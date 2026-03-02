"use client";
import TreatmentCourtsDT from "@/components/manage-treatment-courts/TreatmentCourtsDT";
import PageHeader from "@/components/common/PageHeader";
import { Button } from "@/components/ui/button";
import { PlusIcon } from "lucide-react";

function ManageTreatmentCourtsPage() {
  return (
    <div>
      <PageHeader
        pageTitle="Manage Treatment Courts"
        actions={[
          <Button
            variant="default"
            key="add-court"
            onClick={() => {
              alert("Add Court");
            }}
          >
            <PlusIcon />
            Add Court
          </Button>,
        ]}
      />
      <TreatmentCourtsDT />
    </div>
  );
}

export default ManageTreatmentCourtsPage;
