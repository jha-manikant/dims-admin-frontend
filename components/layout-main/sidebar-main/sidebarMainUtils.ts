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
  ShieldCheck,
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
    label: "Manage Treatment Courts",
    icon: Gavel,
    href: "/manage-treatment-courts",
  },
  {
    id: 2,
    label: "Manage Treatment Court Users",
    icon: UserCog,
    href: "/manage-treatment-court-users",
  },
  {
    id: 3,
    label: "Replicate Treatment Court Users",
    icon: Gavel,
    href: "/replicate-treatment-court-users",
  },
  {
    id: 4,
    label: "Manage PPSD Programs",
    icon: Gavel,
    href: "/manage-ppsd-programs",
  },
  {
    id: 5,
    label: "Manage Labs",
    icon: FlaskConical,
    href: "/manage-labs",
  },
  {
    id: 6,
    label: "Manage Steps Entity",
    icon: ClipboardList,
    href: "/manage-steps-entity",
  },
  {
    id: 7,
    label: "Manage Steps Users",
    icon: Users,
    href: "/manage-steps-users",
  },
  {
    id: 8,
    label: "Add User for Lab Review",
    icon: Users,
    href: "/add-user-for-lab-review",
  },
  {
    id: 9,
    label: "Manage Agency/Provider",
    icon: Building2,
    href: "/manage-agency-provider",
  },
  {
    id: 10,
    label: "Manage Roles",
    icon: Shield,
    href: "/manage-roles",
  },
  {
    id: 11,
    label: "Transfer Coordinator",
    icon: ArrowRightLeft,
    href: "/transfer-coordinator",
  },
  {
    id: 12,
    label: "Manage LCMS Confirmation",
    icon: CheckCircle2,
    href: "/manage-lcms-confirmation",
  },
  {
    id: 13,
    label: "Analytics Pooled Users",
    icon: BarChart3,
    href: "/analytics-pooled-users",
  },
  {
    id: 14,
    label: "Analytics Sessions",
    icon: BarChart3,
    href: "/analytics-sessions",
  },
  {
    id: 15,
    label: "Admin Users",
    icon: UserCog,
    href: "/admin/users",
    requiredPermission: "Users.View",
  },
  {
    id: 16,
    label: "Roles & Permissions",
    icon: ShieldCheck,
    href: "/admin/roles",
    requiredPermission: "Roles.View",
  },
];
