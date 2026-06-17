import { cn } from "@/lib/utils";
import { ISidebarMainMenuItem } from "@/components/layout-main/sidebar-main/sidebarMainTypes";
import Link from "next/link";

interface ISidebarMainMenuItemProps {
  sidebarMainMenuItem: ISidebarMainMenuItem;
  pathName: string;
}

function SidebarMainMenuItem({
  sidebarMainMenuItem,
  pathName,
}: ISidebarMainMenuItemProps) {
  const isActive = pathName === sidebarMainMenuItem.href;

  if (sidebarMainMenuItem.id === 0) {
    return (
      <Link
        key={sidebarMainMenuItem.id}
        href={sidebarMainMenuItem.href}
        className="flex items-center justify-center mt-3 mb-6"
      >
        <span>
          <sidebarMainMenuItem.icon />
        </span>
      </Link>
    );
  }

  return (
    <Link
      href={sidebarMainMenuItem.href}
      className={cn(
        "flex flex-col items-center gap-2 py-3 px-2 text-dims-text-light  text-center hover:bg-dims-primary transition-colors duration-200",
        isActive ? "bg-dims-primary" : ""
      )}
    >
      <span className="bg-dims-bg-light/40 p-2 rounded-lg">
        <sidebarMainMenuItem.icon className="w-5 h-5 shrink-0" />
      </span>
      <span className="text-xs">{sidebarMainMenuItem.label}</span>
    </Link>
  );
}

export default SidebarMainMenuItem;
