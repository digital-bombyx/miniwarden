import { LinkIncludingShortenedCollectionAndTags } from "@linkwarden/types/global";
import getFormatBasedOnPreference from "@linkwarden/lib/getFormatBasedOnPreference";
import { LinksRouteTo } from "@linkwarden/prisma/client";
import type { MouseEvent } from "react";

const openLink = (
  link: LinkIncludingShortenedCollectionAndTags,
  user: any,
  openModal: () => void
) => {
  if (user.linksRouteTo === LinksRouteTo.DETAILS) {
    openModal();
  } else {
    const format = getFormatBasedOnPreference({
      link,
      preference: user.linksRouteTo,
    });

    window.open(
      format !== null
        ? `/preserved/${link?.id}?format=${format}`
        : (link.url as string),
      "_blank"
    );
  }
};

// Local patch: middle click anywhere on a card opens the link in a new tab.
// Nested links and buttons keep their own middle-click behavior.
const isCardMiddleClick = (e: MouseEvent<HTMLElement>) =>
  e.button === 1 && !(e.target as HTMLElement).closest("a, button");

export const middleClickHandlers = (
  link: LinkIncludingShortenedCollectionAndTags,
  user: any,
  editMode?: boolean
) => ({
  // Stops the browser's autoscroll, which would otherwise swallow the click
  onMouseDownCapture: (e: MouseEvent<HTMLElement>) => {
    if (isCardMiddleClick(e)) e.preventDefault();
  },
  onAuxClick: (e: MouseEvent<HTMLElement>) => {
    if (editMode || !isCardMiddleClick(e)) return;
    e.preventDefault();

    // There is no modal in a new tab, so DETAILS falls back to the original URL
    const preference =
      !user?.linksRouteTo || user.linksRouteTo === LinksRouteTo.DETAILS
        ? LinksRouteTo.ORIGINAL
        : user.linksRouteTo;

    openLink(link, { linksRouteTo: preference }, () => {});
  },
});

export default openLink;
