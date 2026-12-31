import type { NextApiRequest, NextApiResponse } from "next";
import { createHash } from "node:crypto";
import { mkdir, readFile, rename, stat, writeFile } from "node:fs/promises";
import path from "node:path";

// Local patch: icons are kept on disk. Upstream downloaded each one again every
// day, and sites without an icon held a connection for up to 3 seconds.
const CACHE_DIR = path.join(process.cwd(), "../../data/favicons");
const DAY = 24 * 60 * 60 * 1000;
const HIT_TTL = 90 * DAY;
const MISS_TTL = 7 * DAY;
const MAX_ICON_BYTES = 1024 * 1024;

type Favicon = { contentType: string; data: string } | { missing: true };

const cacheFile = (origin: string) =>
  path.join(
    CACHE_DIR,
    createHash("sha256").update(origin).digest("hex") + ".json"
  );

async function readCache(origin: string) {
  try {
    const file = cacheFile(origin);
    const [{ mtimeMs }, text] = await Promise.all([
      stat(file),
      readFile(file, "utf8"),
    ]);
    const icon = JSON.parse(text) as Favicon;
    const ttl = "missing" in icon ? MISS_TTL : HIT_TTL;

    return { icon, fresh: Date.now() - mtimeMs < ttl };
  } catch {
    return null;
  }
}

async function writeCache(origin: string, icon: Favicon) {
  try {
    const file = cacheFile(origin);
    const temp = `${file}.${process.pid}.${Math.random()}.tmp`;
    await mkdir(CACHE_DIR, { recursive: true });
    await writeFile(temp, JSON.stringify(icon));
    await rename(temp, file);
  } catch (error) {
    console.error("Could not cache favicon", error);
  }
}

function send(res: NextApiResponse, icon: Favicon) {
  if ("missing" in icon) {
    res.setHeader("Cache-Control", "public, max-age=86400");
    return res.status(204).end();
  }

  res.setHeader("Content-Type", icon.contentType);
  res.setHeader("Cache-Control", "public, max-age=2592000, immutable");
  return res.status(200).send(Buffer.from(icon.data, "base64"));
}

function isImage(ct: string | null) {
  return !!ct && ct.toLowerCase().startsWith("image/");
}

async function fetchImage(src: string, timeoutMs = 1500) {
  const controller = new AbortController();
  const t = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const r = await fetch(src, {
      method: "GET",
      headers: { Accept: "image/*" },
      redirect: "follow",
      signal: controller.signal,
    });

    // "Not found" is an answer; anything else is a failure worth retrying
    if (r.status === 404) return "missing" as const;
    if (!r.ok) return null;

    const ct = r.headers.get("content-type");
    if (!isImage(ct)) return "missing" as const;

    const body = Buffer.from(await r.arrayBuffer());
    if (!body.length || body.length > MAX_ICON_BYTES) return "missing" as const;

    return { data: body.toString("base64"), contentType: ct! };
  } catch {
    return null;
  } finally {
    clearTimeout(t);
  }
}

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  if (req.method !== "GET") return res.status(405).end();

  const raw = req.query.url;
  const urlStr = Array.isArray(raw) ? raw[0] : raw;
  if (!urlStr) return res.status(400).end();

  let u: URL;
  try {
    u = new URL(decodeURIComponent(urlStr));
  } catch {
    return res.status(204).end();
  }

  if (u.protocol !== "http:" && u.protocol !== "https:") {
    return res.status(204).end();
  }

  const origin = u.origin;
  const hostname = u.hostname;

  const canonical = `/api/v1/getFavicon?url=${encodeURIComponent(origin)}`;
  if (req.url !== canonical) {
    res.setHeader("Cache-Control", "public, max-age=3600");
    return res.redirect(308, canonical);
  }

  const cached = await readCache(origin);
  if (cached?.fresh) return send(res, cached.icon);

  const sources = [
    `https://t2.gstatic.com/faviconV2?client=SOCIAL&type=FAVICON&fallback_opts=TYPE,SIZE,URL&url=${encodeURIComponent(
      origin
    )}&size=64`,
    `https://icons.duckduckgo.com/ip3/${hostname}.ico`,
  ];

  let failed = false;

  for (const src of sources) {
    const hit = await fetchImage(src);

    if (hit && hit !== "missing") {
      await writeCache(origin, hit);
      return send(res, hit);
    }

    if (!hit) failed = true;
  }

  if (cached) return send(res, cached.icon);

  // Offline or blocked: try again soon instead of remembering a wrong answer
  if (failed) {
    res.setHeader("Cache-Control", "public, max-age=600");
    return res.status(204).end();
  }

  const missing: Favicon = { missing: true };
  await writeCache(origin, missing);
  return send(res, missing);
}
