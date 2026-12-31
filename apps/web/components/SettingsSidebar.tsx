import { useTranslation } from "next-i18next";
import { useUser } from "@linkwarden/router/user";
import SecondarySidebar, {
  SecondarySidebarLink,
} from "@/components/SecondarySidebar";

export default function SettingsSidebar({
  className,
  toggleSidebar,
  sidebarIsCollapsed,
}: {
  className?: string;
  toggleSidebar?: () => void;
  sidebarIsCollapsed?: boolean;
}) {
  const { t } = useTranslation();
  const { data: user } = useUser();

  const links: SecondarySidebarLink[] = [
    {
      title: t("account"),
      href: "/settings/account",
      icon: "bi-person",
    },
    {
      title: t("password"),
      href: "/settings/password",
      icon: "bi-lock",
    },
  ];

  if (process.env.NEXT_PUBLIC_STRIPE && !user?.parentSubscriptionId) {
    links.push({
      title: t("billing"),
      href: "/settings/billing",
      icon: "bi-credit-card",
    });
  }

  return (
    <SecondarySidebar
      className={className}
      toggleSidebar={toggleSidebar}
      sidebarIsCollapsed={sidebarIsCollapsed}
      links={links}
    />
  );
}
