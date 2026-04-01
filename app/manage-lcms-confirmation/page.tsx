"use client";
import PageHeader from "@/components/common/PageHeader";
import ManageLCMSConfirmationDT from "@/components/manage-lcms-confirmation/ManageLCMSConfirmationDT";
import AddEditLCMSLabDrawer from "@/components/manage-lcms-confirmation/addEditLCMSLabDrawer/AddEditLCMSLabDrawer";
import { Button } from "@/components/ui/button";
import { PlusIcon } from "lucide-react";
import { useState } from "react";

function ManageLCMSConfirmationPage() {
  const [drawerOpen, setDrawerOpen] = useState(false);

  return (
    <div>
      <PageHeader
        pageTitle="Manage LCMS Confirmation"
        actions={[
          <Button
            variant="default"
            key="add-lcms-lab"
            onClick={() => setDrawerOpen(true)}
          >
            <PlusIcon />
            Add Lab
          </Button>,
        ]}
      />
      <ManageLCMSConfirmationDT />
      <AddEditLCMSLabDrawer
        isOpen={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        mode="add"
      />
    </div>
  );
}

export default ManageLCMSConfirmationPage;
