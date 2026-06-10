"use client";

import { sidebarMainMenuItems } from "@/components/layout-main/sidebar-main/sidebarMainUtils";
import { useAuth } from "@/contexts/AuthContext";
import { usePathname } from "next/navigation";
import SidebarMainMenuItem from "./SidebarMainMenuItem";

function SidebarMain() {
  const pathname = usePathname();
  const { permissions } = useAuth();

  const visibleItems = sidebarMainMenuItems.filter(
    (item) =>
      !item.requiredPermission || permissions.has(item.requiredPermission)
  );

  return (
    <aside className="bg-dims-bg-dark h-screen overflow-x-hidden overflow-y-auto">
      {visibleItems.map((sidebarMainMenuItem) => {
        return (
          <SidebarMainMenuItem
            key={sidebarMainMenuItem.id}
            sidebarMainMenuItem={sidebarMainMenuItem}
            pathName={pathname}
          />
        );
      })}
    </aside>
  );
}

export default SidebarMain;
