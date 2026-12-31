import { meiliClient } from "@linkwarden/lib/meilisearchClient";
import { MEILI_INDEX_VERSION } from "@linkwarden/lib/constants";
import { delay } from "@linkwarden/lib/utils";
import { prisma } from "@linkwarden/prisma";

// Local patch: what is left of apps/worker with archiving, RSS and AI tagging
// off, running inside the web server.

const INTERVAL_IN_SECONDS = Number(process.env.ARCHIVE_SCRIPT_INTERVAL) || 10;
const TAKE_COUNT = Number(process.env.INDEX_TAKE_COUNT) || 200;
const TASK_TIMEOUT = Number(process.env.MEILI_TIMEOUT) || 1000000;

const NOT_INDEXED = {
  OR: [{ indexVersion: { not: MEILI_INDEX_VERSION } }, { indexVersion: null }],
};

const log = (message: string) => console.log(`[background] ${message}`);

async function setupIndex() {
  if (!meiliClient) return;

  try {
    await meiliClient.getIndex("links");
  } catch {
    const task = await meiliClient.createIndex("links", { primaryKey: "id" });
    await meiliClient.waitForTask(task.taskUid, { timeOutMs: TASK_TIMEOUT });
  }

  const index = meiliClient.index("links");

  await index.updateFilterableAttributes([
    "collectionOwnerId",
    "collectionMemberIds",
    "collectionName",
    "tags",
    "pinnedBy",
    "url",
    "type",
    "name",
    "description",
    "collectionIsPublic",
    "creationTimestamp",
  ]);

  const sortable = await index.updateSortableAttributes(["id", "name"]);
  await index.waitForTask(sortable.taskUid, { timeOutMs: TASK_TIMEOUT });
}

// Returns how many links were indexed
async function indexLinks() {
  if (!meiliClient) return 0;

  const links = await prisma.link.findMany({
    where: NOT_INDEXED,
    take: TAKE_COUNT,
    orderBy: { id: "desc" },
    select: {
      id: true,
      name: true,
      url: true,
      type: true,
      description: true,
      textContent: true,
      createdAt: true,
      updatedAt: true,
      collection: {
        select: {
          name: true,
          ownerId: true,
          isPublic: true,
          members: { select: { userId: true } },
        },
      },
      tags: { select: { name: true } },
      pinnedBy: { select: { id: true } },
    },
  });

  if (links.length === 0) return 0;

  const index = meiliClient.index("links");
  const { taskUid } = await index.addDocuments(
    links.map(({ collection, createdAt, updatedAt, ...link }) => ({
      ...link,
      collectionOwnerId: collection.ownerId,
      collectionMemberIds: collection.members.map((m) => m.userId),
      collectionIsPublic: collection.isPublic,
      collectionName: collection.name,
      tags: link.tags.map((t) => t.name),
      pinnedBy: link.pinnedBy.map((p) => p.id),
      creationTimestamp: createdAt.getTime() / 1000,
    }))
  );

  const task = await index.waitForTask(taskUid, { timeOutMs: TASK_TIMEOUT });

  if (task.status !== "succeeded")
    throw new Error(`Indexing failed: ${task.error?.message}`);

  // A link edited in the meantime has a newer updatedAt and stays in the queue
  await prisma.$transaction(
    links.map(({ id, updatedAt }) =>
      prisma.link.updateMany({
        where: { id, updatedAt },
        data: { indexVersion: MEILI_INDEX_VERSION, updatedAt },
      })
    )
  );

  log(`Indexed ${links.length} links.`);
  return links.length;
}

// Imported links arrive without this mark, and the interface would keep
// polling for archives that nobody is going to make.
async function skipPreservation() {
  if (process.env.DISABLE_PRESERVATION !== "true") return;

  await prisma.link.updateMany({
    where: { lastPreserved: null, url: { not: null } },
    data: {
      lastPreserved: new Date().toISOString(),
      readable: "unavailable",
      image: "unavailable",
      monolith: "unavailable",
      pdf: "unavailable",
      preview: "unavailable",
      indexVersion: null,
    },
  });
}

export async function startBackgroundJobs() {
  let indexReady = false;
  log("Started.");

  while (true) {
    let indexed = 0;

    try {
      if (!indexReady) {
        await setupIndex();
        indexReady = true;
      }

      await skipPreservation();
      indexed = await indexLinks();
    } catch (error) {
      console.error("[background]", error);
    }

    if (indexed < TAKE_COUNT) await delay(INTERVAL_IN_SECONDS);
  }
}
