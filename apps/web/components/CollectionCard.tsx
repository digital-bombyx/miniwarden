import Link from "next/link";
import { CollectionIncludingMembersAndLinkCount } from "@linkwarden/types/global";
import React, { useState } from "react";
import usePermissions from "@/hooks/usePermissions";
import EditCollectionModal from "./ModalContent/EditCollectionModal";
import DeleteCollectionModal from "./ModalContent/DeleteCollectionModal";
import { useTranslation } from "next-i18next";
import { useUser } from "@linkwarden/router/user";
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";
import { Button } from "./ui/button";
import Icon from "@/components/Icon";
import { IconWeight } from "@phosphor-icons/react";

export default function CollectionCard({
  collection,
}: {
  collection: CollectionIncludingMembersAndLinkCount;
}) {
  const { t } = useTranslation();
  const { data: user } = useUser();

  const formattedDate = new Date(collection.createdAt as string).toLocaleString(
    t("locale"),
    {
      year: "numeric",
      month: "short",
      day: "numeric",
    }
  );

  const permissions = usePermissions(collection.id as number);

  const [editCollectionModal, setEditCollectionModal] = useState(false);
  const [deleteCollectionModal, setDeleteCollectionModal] = useState(false);

  // Local patch: the collection's own icon, same as in the sidebar
  const collectionIcon = collection.icon ? (
    <Icon
      icon={collection.icon}
      size={28}
      weight={(collection.iconWeight || "regular") as IconWeight}
      color={collection.color}
      className="shrink-0"
    />
  ) : (
    <i
      className="bi-folder-fill shrink-0 leading-none text-2xl"
      style={{ color: collection.color }}
    ></i>
  );

  return (
    <div className="relative">
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button
            variant="ghost"
            size="icon"
            className="absolute right-3 inset-y-0 my-auto z-20"
          >
            <i title="More" className="bi-three-dots text-xl text-neutral" />
          </Button>
        </DropdownMenuTrigger>

        <DropdownMenuContent
          sideOffset={4}
          side="bottom"
          align="end"
          className="z-[30]"
        >
          {permissions === true && (
            <DropdownMenuItem onSelect={() => setEditCollectionModal(true)}>
              <i className="bi-pencil-square" />
              {t("edit_collection_info")}
            </DropdownMenuItem>
          )}

          <DropdownMenuSeparator />

          <DropdownMenuItem
            onSelect={() => setDeleteCollectionModal(true)}
            className="text-error"
          >
            {permissions === true ? (
              <>
                <i className="bi-trash" />
                {t("delete_collection")}
              </>
            ) : (
              <>
                <i className="bi-box-arrow-left" />
                {t("leave_collection")}
              </>
            )}
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      {/* Local patch: one-line card, the height of a link row */}
      <Link
        href={`/collections/${collection.id}`}
        title={`${collection.name} (${formattedDate})`}
        style={{
          backgroundImage: `linear-gradient(45deg, ${collection.color}30 10%, oklch(var(--b2)) 50%, oklch(var(--b2)) 100%)`,
        }}
        className="flex items-center gap-3 h-14 pl-4 pr-14 rounded-xl shadow-md hover:shadow-none duration-200 border border-neutral-content"
      >
        {collectionIcon}
        <p className="truncate flex-1 min-w-0">{collection.name}</p>
        <div className="font-bold text-sm flex gap-1 items-center shrink-0">
          {collection.isPublic && (
            <i
              className="bi-globe2 drop-shadow text-neutral"
              title={t("collection_publicly_shared")}
            ></i>
          )}
          <i
            className="bi-link-45deg text-lg text-neutral"
            title={t("links")}
          ></i>
          {collection._count && collection._count.links}
        </div>
      </Link>
      {editCollectionModal && (
        <EditCollectionModal
          onClose={() => setEditCollectionModal(false)}
          activeCollection={collection}
        />
      )}
      {deleteCollectionModal && (
        <DeleteCollectionModal
          onClose={() => setDeleteCollectionModal(false)}
          activeCollection={collection}
        />
      )}
    </div>
  );
}
