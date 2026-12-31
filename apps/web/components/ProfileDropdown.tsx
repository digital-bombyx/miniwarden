import Image from "next/image";
import Link from "next/link";
import { signOut } from "next-auth/react";
import { useTranslation } from "next-i18next";
import { useUser } from "@linkwarden/router/user";
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
} from "@/components/ui/dropdown-menu";
import { Button } from "./ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";

export default function ProfileDropdown({
  showName,
  tooltipSide,
  dropdownSide,
  dropdownAlign,
}: {
  showName?: boolean;
  tooltipSide?: "top" | "right" | "bottom" | "left";
  dropdownSide?: "top" | "right" | "bottom" | "left";
  dropdownAlign?: "center" | "start" | "end";
}) {
  const { t } = useTranslation();
  const { data: user } = useUser();
  const trigger = (
    <DropdownMenuTrigger>
      {showName ? (
        <div className="flex items-center gap-2 rounded-full h-10 px-0 justify-start min-w-0 w-fit">
          <Image
            src="/android-chrome-192x192.png"
            width={32}
            height={32}
            alt=""
            className="w-8 h-8 rounded-full"
            draggable={false}
            unoptimized
          />
          <span className="truncate text-sm max-w-48">
            {user?.name || user?.username}
          </span>
        </div>
      ) : (
        <Button variant="ghost" className="rounded-full p-1">
          <Image
            src="/android-chrome-192x192.png"
            width={32}
            height={32}
            alt=""
            className="w-8 h-8 rounded-full"
            draggable={false}
            unoptimized
          />
        </Button>
      )}
    </DropdownMenuTrigger>
  );

  return (
    <DropdownMenu>
      {tooltipSide ? (
        <TooltipProvider>
          <Tooltip>
            <TooltipTrigger asChild>{trigger}</TooltipTrigger>
            <TooltipContent side={tooltipSide} className="max-w-40 truncate">
              {t("account")}
            </TooltipContent>
          </Tooltip>
        </TooltipProvider>
      ) : (
        trigger
      )}
      <DropdownMenuContent
        align={dropdownAlign || "start"}
        side={dropdownSide}
        className="min-w-40"
      >
        <DropdownMenuItem asChild>
          <Link href="/settings/account" className="whitespace-nowrap">
            <i className="bi-gear"></i>
            {t("settings")}
          </Link>
        </DropdownMenuItem>

        <DropdownMenuItem asChild>
          <div onClick={() => signOut()} className="whitespace-nowrap">
            <i className="bi-box-arrow-left" />
            {t("logout")}
          </div>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
