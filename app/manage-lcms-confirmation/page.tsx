"use client";
import ManageLCMSConfirmationDT from "@/components/manage-lcms-confirmation/ManageLCMSConfirmationDT";
import PageHeader from "@/components/common/PageHeader";
import { Button } from "@/components/ui/button";
import { PlusIcon } from "lucide-react";

function ManageLCMSConfirmationPage() {
  return (
    <div>
      <PageHeader
        pageTitle="Manage LCMS Confirmation"
        actions={[
          <Button
            variant="default"
            key="add-lcms-lab"
            onClick={() => {
              alert("Add Lab");
            }}
          >
            <PlusIcon />
            Add Lab
          </Button>,
        ]}
      />
      <ManageLCMSConfirmationDT />
    </div>
  );
}

export default ManageLCMSConfirmationPage;
