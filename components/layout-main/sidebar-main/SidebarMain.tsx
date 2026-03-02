"use client";

import { sidebarMainMenuItems } from "@/components/layout-main/sidebar-main/sidebarMainUtils";
import { usePathname } from "next/navigation";
import SidebarMainMenuItem from "./SidebarMainMenuItem";

function SidebarMain() {
  const pathname = usePathname();

  return (
    <aside className="bg-dims-bg-dark h-screen overflow-x-hidden overflow-y-auto">
      {sidebarMainMenuItems.map((sidebarMainMenuItem) => {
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
