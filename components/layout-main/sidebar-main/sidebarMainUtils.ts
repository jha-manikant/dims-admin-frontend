import Logo from "@/components/common/logo/Logo";
import { ISidebarMainMenuItem } from "@/components/layout-main/sidebar-main/sidebarMain";
import {
  FlaskConical,
  Gavel,
  Users,
  ClipboardList,
  Building2,
  UserCog,
  Shield,
  ArrowRightLeft,
  CheckCircle2,
  BarChart3,
} from "lucide-react";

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
  {
    id: 5,
    label: "Manage Steps Entity",
    icon: ClipboardList,
    href: "/manage-steps-entity",
  },
  {
    id: 6,
    label: "Manage Steps Users",
    icon: Users,
    href: "/manage-steps-users",
  },
  {
    id: 7,
    label: "Manage Agency/Provider",
    icon: Building2,
    href: "/manage-agency-provider",
  },
  {
    id: 8,
    label: "Manage Users",
    icon: UserCog,
    href: "/manage-users",
  },
  {
    id: 9,
    label: "Manage Roles",
    icon: Shield,
    href: "/manage-roles",
  },
  {
    id: 10,
    label: "Transfer Coordinator",
    icon: ArrowRightLeft,
    href: "/transfer-coordinator",
  },
  {
    id: 11,
    label: "Manage LCMS Confirmation",
    icon: CheckCircle2,
    href: "/manage-lcms-confirmation",
  },
  {
    id: 12,
    label: "Analytics Pooled Users",
    icon: BarChart3,
    href: "/analytics-pooled-users",
  },
  {
    id: 13,
    label: "Analytics Sessions",
    icon: BarChart3,
    href: "/analytics-sessions",
  },
];
