"use client";

import ContentMain from "@/components/layout-main/ContentMain";
import NavbarMain from "@/components/layout-main/NavbarMain";
import SidebarMain from "@/components/layout-main/sidebar-main/SidebarMain";
import ProtectedShell from "@/components/auth/ProtectedShell";
import { usePathname } from "next/navigation";

/** Routes that render without the authenticated admin chrome. */
const BARE_ROUTES = ["/login"];

export default function AppShell({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();

  if (BARE_ROUTES.includes(pathname)) {
    return <>{children}</>;
  }

  return (
    <ProtectedShell>
      <div className="grid grid-cols-[80px_1fr]">
        <SidebarMain />
        <div className="grid grid-rows-[56px_calc(100vh-56px)]">
          <NavbarMain />
          <ContentMain>{children}</ContentMain>
        </div>
      </div>
    </ProtectedShell>
  );
}
