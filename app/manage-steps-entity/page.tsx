"use client";
import ManageStepsEntityDT from "@/components/manage-steps-entity/ManageStepsEntityDT";
import PageHeader from "@/components/common/PageHeader";
import { Button } from "@/components/ui/button";
import { PlusIcon } from "lucide-react";

function ManageStepsEntityPage() {
  return (
    <div>
      <PageHeader
        pageTitle="Manage Steps Entity"
        actions={[
          <Button
            variant="default"
            key="add-entity"
            onClick={() => {
              alert("Add Entity");
            }}
          >
            <PlusIcon />
            Add Entity
          </Button>,
        ]}
      />
      <ManageStepsEntityDT />
    </div>
  );
}

export default ManageStepsEntityPage;
