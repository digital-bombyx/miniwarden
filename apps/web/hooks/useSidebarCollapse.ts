// Local patch: the sidebar is always expanded on wide screens. Narrow windows
// still collapse it and have their own expand button (see SidebarShell).
export default function useSidebarCollapse(): {
  sidebarIsCollapsed: boolean;
  toggleSidebar?: () => void;
} {
  return { sidebarIsCollapsed: false, toggleSidebar: undefined };
}
