"use client";

import AddEditStepsEntityDrawer from "@/components/manage-steps-entity/addEditStepsEntityDrawer/AddEditStepsEntityDrawer";
import type { StepsEntity } from "@/components/manage-steps-entity/manageStepsEntityUtils";
import ManageStepsEntityDT from "@/components/manage-steps-entity/ManageStepsEntityDT";
import PageHeader from "@/components/common/PageHeader";
import { Button } from "@/components/ui/button";
import { PlusIcon } from "lucide-react";
import { useState } from "react";

function ManageStepsEntityPage() {
  const [isOpen, setIsOpen] = useState(false);
  const [mode, setMode] = useState<"add" | "edit">("add");
  const [selectedEntity, setSelectedEntity] = useState<StepsEntity | null>(
    null
  );

  const handleAdd = () => {
    setSelectedEntity(null);
    setMode("add");
    setIsOpen(true);
  };

  const handleEdit = (entity: StepsEntity) => {
    setSelectedEntity(entity);
    setMode("edit");
    setIsOpen(true);
  };

  return (
    <div>
      <PageHeader
        pageTitle="Manage Steps Entity"
        actions={[
          <Button variant="default" key="add-entity" onClick={handleAdd}>
            <PlusIcon />
            Add Entity
          </Button>,
        ]}
      />

      <ManageStepsEntityDT onEdit={handleEdit} />

      <AddEditStepsEntityDrawer
        isOpen={isOpen}
        onClose={() => setIsOpen(false)}
        mode={mode}
        defaultValues={selectedEntity ?? undefined}
      />
    </div>
  );
}

export default ManageStepsEntityPage;
