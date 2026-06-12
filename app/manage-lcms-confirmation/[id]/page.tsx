"use client";

import NoAccessCard from "@/components/auth/NoAccessCard";
import PageHeader from "@/components/common/PageHeader";
import PillTabs from "@/components/common/PillTabs";
import AssaysTab from "@/components/manage-lcms-confirmation/labDetails/assays/AssaysTab";
import BillingAddressTab from "@/components/manage-lcms-confirmation/labDetails/billingAddress/BillingAddressTab";
import ContactsTab from "@/components/manage-lcms-confirmation/labDetails/contacts/ContactsTab";
import {
  LAB_DETAIL_TABS,
  type LabDetailTabKey,
} from "@/components/manage-lcms-confirmation/labDetails/labDetailsTabs";
import PanelPricingTab from "@/components/manage-lcms-confirmation/labDetails/panelPricing/PanelPricingTab";
import PanelsTab from "@/components/manage-lcms-confirmation/labDetails/panels/PanelsTab";
import ShippingAddressTab from "@/components/manage-lcms-confirmation/labDetails/shippingAddress/ShippingAddressTab";
import { Button } from "@/components/ui/button";
import { useHasPermission } from "@/contexts/AuthContext";
import { PERMISSIONS } from "@/lib/auth/permissions";
import { ArrowLeftIcon } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";

const TAB_COMPONENTS: Record<LabDetailTabKey, React.ComponentType> = {
  "billing-address": BillingAddressTab,
  "shipping-address": ShippingAddressTab,
  contacts: ContactsTab,
  assays: AssaysTab,
  panels: PanelsTab,
  "panel-pricing": PanelPricingTab,
};

export default function LabDetailsPage() {
  const router = useRouter();
  const canView = useHasPermission(PERMISSIONS.LcmsLabsView);
  const [activeTab, setActiveTab] =
    useState<LabDetailTabKey>("billing-address");

  const ActiveTabComponent = TAB_COMPONENTS[activeTab];

  if (!canView) return <NoAccessCard />;

  return (
    <div>
      <PageHeader
        pageTitle="Manage LCMS Lab"
        actions={[
          <Button
            key="back"
            variant="outline"
            onClick={() => router.push("/manage-lcms-confirmation")}
          >
            <ArrowLeftIcon />
            Back
          </Button>,
        ]}
      />

      <div className="flex flex-col gap-6">
        <PillTabs
          tabs={LAB_DETAIL_TABS}
          activeKey={activeTab}
          onChange={(k) => setActiveTab(k as LabDetailTabKey)}
        />

        <ActiveTabComponent />
      </div>
    </div>
  );
}
