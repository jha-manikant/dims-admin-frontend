"use client";
import ManageLabsDT from "@/components/manage-labs/ManageLabsDT";
import PageHeader from "@/components/common/PageHeader";
import { Button } from "@/components/ui/button";
import { PlusIcon } from "lucide-react";

function ManageLabsPage() {
  return (
    <div>
      <PageHeader
        pageTitle="Manage Labs"
        actions={[
          <Button
            variant="default"
            key="add-lab"
            onClick={() => {
              alert("Add Lab");
            }}
          >
            <PlusIcon />
            Add Lab
          </Button>,
        ]}
      />
      <ManageLabsDT />
    </div>
  );
}

export default ManageLabsPage;
