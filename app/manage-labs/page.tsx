"use client";

import AddEditLabDrawer from "@/components/manage-labs/addEditLabDrawer/AddEditLabDrawer";
import type { ManageLab } from "@/components/manage-labs/manageLabsUtils";
import ManageLabsDT from "@/components/manage-labs/ManageLabsDT";
import PageHeader from "@/components/common/PageHeader";
import { Button } from "@/components/ui/button";
import { PlusIcon } from "lucide-react";
import { useState } from "react";

function ManageLabsPage() {
  const [isOpen, setIsOpen] = useState(false);
  const [mode, setMode] = useState<"add" | "edit">("add");
  const [selectedLab, setSelectedLab] = useState<ManageLab | null>(null);

  const handleAdd = () => {
    setSelectedLab(null);
    setMode("add");
    setIsOpen(true);
  };

  const handleEdit = (lab: ManageLab) => {
    setSelectedLab(lab);
    setMode("edit");
    setIsOpen(true);
  };

  return (
    <div>
      <PageHeader
        pageTitle="Manage Labs"
        actions={[
          <Button variant="default" key="add-lab" onClick={handleAdd}>
            <PlusIcon />
            Add Lab
          </Button>,
        ]}
      />

      <ManageLabsDT onEdit={handleEdit} />

      <AddEditLabDrawer
        isOpen={isOpen}
        onClose={() => setIsOpen(false)}
        mode={mode}
        defaultValues={selectedLab ?? undefined}
      />
    </div>
  );
}

export default ManageLabsPage;
