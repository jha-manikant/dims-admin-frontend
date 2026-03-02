import Logo from "@/components/common/logo/Logo";
import { ISidebarMainMenuItem } from "@/components/layout-main/sidebar-main/sidebarMain";
import { FlaskConical, Gavel, Users } from "lucide-react";

export const sidebarMainMenuItems: Array<ISidebarMainMenuItem> = [
  {
    id: 0,
    label: "Dashboard",
    icon: Logo,
    href: "/",
  },
  {
    id: 1,
    label: "Add User for Lab Review",
    icon: Users,
    href: "/add-user-for-lab-review",
  },
  {
    id: 2,
    label: "Manage Treatment Courts",
    icon: Gavel,
    href: "/manage-treatment-courts",
  },
  {
    id: 3,
    label: "Manage Labs",
    icon: FlaskConical,
    href: "/manage-labs",
  },
  {
    id: 4,
    label: "Manage Pretrial / Probation / Supervision Programs",
    icon: Gavel,
    href: "/manage-pretrial-probation-supervision-programs",
  },
];
