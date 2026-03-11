"use client";
import AddEditCourtDrawer from "@/components/manage-treatment-courts/addEditCourtDrawer/AddEditCourtDrawer";
import type { TreatmentCourt } from "@/components/manage-treatment-courts/addEditCourtDrawer/courtFormTypes";
import TreatmentCourtsDT from "@/components/manage-treatment-courts/TreatmentCourtsDT";
import PageHeader from "@/components/common/PageHeader";
import { Button } from "@/components/ui/button";
import { PlusIcon } from "lucide-react";
import { useState } from "react";

function ManageTreatmentCourtsPage() {
  const [isOpen, setIsOpen] = useState(false);
  const [mode, setMode] = useState<"add" | "edit">("add");
  const [selectedCourt, setSelectedCourt] = useState<TreatmentCourt | null>(
    null
  );

  const handleAdd = () => {
    setSelectedCourt(null);
    setMode("add");
    setIsOpen(true);
  };

  const handleEdit = (court: TreatmentCourt) => {
    setSelectedCourt(court);
    setMode("edit");
    setIsOpen(true);
  };

  return (
    <div>
      <PageHeader
        pageTitle="Manage Treatment Courts"
        actions={[
          <Button variant="default" key="add-court" onClick={handleAdd}>
            <PlusIcon />
            Add Court
          </Button>,
        ]}
      />
      <TreatmentCourtsDT onEdit={handleEdit} />

      <AddEditCourtDrawer
        isOpen={isOpen}
        onClose={() => setIsOpen(false)}
        mode={mode}
        defaultValues={selectedCourt ?? undefined}
      />
    </div>
  );
}

export default ManageTreatmentCourtsPage;
