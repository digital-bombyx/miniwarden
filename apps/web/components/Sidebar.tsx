import { useRouter } from "next/router";
import { useEffect, useState } from "react";
import { Transition } from "@headlessui/react";
import SidebarHighlightLink from "@/components/SidebarHighlightLink";
import CollectionListing from "@/components/CollectionListing";
import { useTranslation } from "next-i18next";
import { useCollections } from "@linkwarden/router/collections";
import { Button } from "./ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";
import SidebarShell, { ActionIcon } from "@/components/SidebarShell";
import SidebarScrollArea from "@/components/SidebarScrollArea";
import NewLinkModal from "./ModalContent/NewLinkModal";
import NewCollectionModal from "./ModalContent/NewCollectionModal";
import SearchModal, { isAppleDevice } from "./ModalContent/SearchModal";

export default function Sidebar({
  className,
  toggleSidebar,
  sidebarIsCollapsed,
}: {
  className?: string;
  toggleSidebar?: () => void;
  sidebarIsCollapsed?: boolean;
}) {
  const { t } = useTranslation();
  const [collectionDisclosure, setCollectionDisclosure] = useState<boolean>(
    () => {
      const storedValue = localStorage.getItem("collectionDisclosure");
      return storedValue ? storedValue === "true" : true;
    }
  );

  const [searchModal, setSearchModal] = useState(false);
  const [newLinkModal, setNewLinkModal] = useState(false);
  const [newCollectionModal, setNewCollectionModal] = useState(false);

  const { data: collections } = useCollections();

  const [active, setActive] = useState("");

  const router = useRouter();

  useEffect(() => {
    localStorage.setItem(
      "collectionDisclosure",
      collectionDisclosure ? "true" : "false"
    );
  }, [collectionDisclosure]);

  useEffect(() => {
    setActive(router.asPath);
  }, [router, collections]);

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (
        e.key.toLowerCase() === "k" &&
        (isAppleDevice ? e.metaKey : e.ctrlKey)
      ) {
        e.preventDefault();
        setSearchModal((prev) => !prev);
      }
    };
    document.addEventListener("keydown", handler);
    return () => document.removeEventListener("keydown", handler);
  }, []);

  return (
    <SidebarShell
      className={className}
      toggleSidebar={toggleSidebar}
      sidebarIsCollapsed={sidebarIsCollapsed}
    >
      {({ collapsed, toggle, closeMobileSidebar }) => {
        const openModal = (setModal: (value: boolean) => void) => {
          setModal(true);
          closeMobileSidebar();
        };

        const navLinks = (
          <div className={cn("flex flex-col gap-2", collapsed && "gap-3")}>
            <SidebarHighlightLink
              title={t("dashboard")}
              href={`/dashboard`}
              icon={"bi-house"}
              active={active === `/dashboard`}
              sidebarIsCollapsed={collapsed}
            />
            <SidebarHighlightLink
              title={t("collections")}
              href={`/collections`}
              icon={"bi-folder"}
              active={active === `/collections`}
              sidebarIsCollapsed={collapsed}
              expanded={collectionDisclosure}
              onToggleExpand={
                collapsed
                  ? undefined
                  : () => setCollectionDisclosure(!collectionDisclosure)
              }
            />
            {!collapsed && (
              <Transition
                show={collectionDisclosure}
                enter="transition duration-100 ease-out"
                enterFrom="transform opacity-0 -translate-y-3"
                enterTo="transform opacity-100 translate-y-0"
                leave="transition duration-100 ease-out"
                leaveFrom="transform opacity-100 translate-y-0"
                leaveTo="transform opacity-0 -translate-y-3"
              >
                <div className="pl-4">
                  <CollectionListing />
                </div>
              </Transition>
            )}
          </div>
        );

        return (
          <>
            {collapsed ? (
              <div className="flex flex-col items-center gap-3 shrink-0">
                <ActionIcon
                  icon="bi-search"
                  variant="default"
                  label={t("search_for_links")}
                  tooltipSide="right"
                  onClick={() => openModal(setSearchModal)}
                />
                <DropdownMenu>
                  <TooltipProvider>
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <DropdownMenuTrigger asChild>
                          <Button
                            variant="primary"
                            size="icon"
                            className="h-9 w-9 shrink-0"
                            aria-label={t("create_new")}
                          >
                            <i className="bi-plus-lg text-lg leading-none" />
                          </Button>
                        </DropdownMenuTrigger>
                      </TooltipTrigger>
                      <TooltipContent side="right">
                        {t("create_new")}
                      </TooltipContent>
                    </Tooltip>
                  </TooltipProvider>
                  <DropdownMenuContent side="right" align="start">
                    <DropdownMenuItem
                      onSelect={() => openModal(setNewLinkModal)}
                    >
                      <i className="bi-link-45deg" />
                      {t("new_link")}
                    </DropdownMenuItem>
                    <DropdownMenuItem
                      onSelect={() => openModal(setNewCollectionModal)}
                    >
                      <i className="bi-folder-plus" />
                      {t("new_collection")}
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            ) : (
              <div className="flex flex-col gap-2 shrink-0 pt-1 px-1">
                <Button
                  size="sm"
                  variant="default"
                  className="justify-between whitespace-nowrap h-8"
                  onClick={() => openModal(setSearchModal)}
                >
                  <div className="flex gap-2 items-center">
                    <i className="bi-search leading-none" />
                    {t("search_for_links")}
                  </div>
                </Button>

                <div className="flex items-center gap-1.5">
                  <Button
                    variant="primary"
                    className="flex-1 min-w-0 h-9 justify-center whitespace-nowrap"
                    onClick={() => openModal(setNewLinkModal)}
                  >
                    <i className="bi-plus-lg text-lg leading-none" />
                    {t("new_link")}
                  </Button>

                  <ActionIcon
                    icon="bi-folder-plus"
                    variant="default"
                    label={t("new_collection")}
                    onClick={() => openModal(setNewCollectionModal)}
                  />
                </div>
              </div>
            )}

            {collapsed ? (
              <div className="flex-1 min-h-0 flex flex-col items-center justify-center">
                {navLinks}
              </div>
            ) : (
              <SidebarScrollArea>{navLinks}</SidebarScrollArea>
            )}
            {searchModal && (
              <SearchModal onClose={() => setSearchModal(false)} />
            )}
            {newLinkModal && (
              <NewLinkModal onClose={() => setNewLinkModal(false)} />
            )}
            {newCollectionModal && (
              <NewCollectionModal
                onClose={() => setNewCollectionModal(false)}
              />
            )}
          </>
        );
      }}
    </SidebarShell>
  );
}
