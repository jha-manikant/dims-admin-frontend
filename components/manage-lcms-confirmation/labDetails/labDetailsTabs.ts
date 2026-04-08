import type { PillTab } from "@/components/common/PillTabs";

export const LAB_DETAIL_TABS = [
  { key: "billing-address", label: "Billing Address" },
  { key: "shipping-address", label: "Shipping Address" },
  { key: "contacts", label: "Contacts" },
  { key: "assays", label: "Assays" },
  { key: "panels", label: "Panels" },
  { key: "panel-pricing", label: "Panel Pricing" },
] as const satisfies readonly PillTab[];

export type LabDetailTabKey = (typeof LAB_DETAIL_TABS)[number]["key"];
