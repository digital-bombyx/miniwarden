import {
  CollectionIncludingMembersAndLinkCount,
  LinkIncludingShortenedCollectionAndTags,
} from "@linkwarden/types/global";
import { useMemo } from "react";
import { useTranslation } from "next-i18next";
import { useCollections } from "@linkwarden/router/collections";
import { useUser } from "@linkwarden/router/user";
import useMediaQuery from "@/hooks/useMediaQuery";
import LinkList from "@/components/LinkViews/LinkComponents/LinkList";

const noop = () => {};

// Local patch: pinned links on the dashboard, as the same rows as on list pages
export default function PinnedLinks({
  links,
  isLoading,
}: {
  links: LinkIncludingShortenedCollectionAndTags[];
  isLoading?: boolean;
}) {
  const { t } = useTranslation();
  const { data: collections = [] } = useCollections();
  const { data: user } = useUser();
  const disableDraggable = useMediaQuery("(max-width: 1023px)");

  const collectionsById = useMemo(
    () => new Map(collections.map((c) => [c.id as number, c])),
    [collections]
  );

  if (isLoading) return <div className="skeleton h-14 w-full"></div>;

  return (
    <div className="flex flex-col">
      {links.map((link, i) => (
        <LinkList
          key={link.id}
          link={link}
          collection={
            collectionsById.get(
              link.collection.id as number
            ) as CollectionIncludingMembersAndLinkCount
          }
          isPublicRoute={false}
          t={t}
          disableDraggable={disableDraggable}
          user={user}
          isSelected={false}
          toggleSelected={noop}
          count={i}
        />
      ))}
    </div>
  );
}
