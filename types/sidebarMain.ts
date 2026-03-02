import { LucideIcon } from "lucide-react";
import { ComponentType } from "react";

type IconType = LucideIcon | ComponentType;

export interface ISidebarMainMenuItem {
  id: number;
  label: string;
  icon: IconType;
  href: string;
}
