"use client";
import ManageAgencyProviderDT from "@/components/manage-agency-provider/ManageAgencyProviderDT";
import PageHeader from "@/components/common/PageHeader";
import { Button } from "@/components/ui/button";
import { PlusIcon } from "lucide-react";

function ManageAgencyProviderPage() {
  return (
    <div>
      <PageHeader
        pageTitle="Manage Agency/Provider"
        actions={[
          <Button
            variant="default"
            key="add-agency-provider"
            onClick={() => {
              alert("Add Agency/Provider");
            }}
          >
            <PlusIcon />
            Add Agency/Provider
          </Button>,
        ]}
      />
      <ManageAgencyProviderDT />
    </div>
  );
}

export default ManageAgencyProviderPage;
