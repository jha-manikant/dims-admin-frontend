"use client";

import NoAccessCard from "@/components/auth/NoAccessCard";
import PageHeader from "@/components/common/PageHeader";
import AddEditStepsEntityDrawer from "@/components/manage-steps-entity/addEditStepsEntityDrawer/AddEditStepsEntityDrawer";
import ManageStepsEntityDT from "@/components/manage-steps-entity/ManageStepsEntityDT";
import type { StepsEntity } from "@/components/manage-steps-entity/manageStepsEntityUtils";
import { Button } from "@/components/ui/button";
import { useHasPermission } from "@/contexts/AuthContext";
import { PERMISSIONS } from "@/lib/auth/permissions";
import { PlusIcon } from "lucide-react";
import { useState } from "react";

function ManageStepsEntityPage() {
  const canView = useHasPermission(PERMISSIONS.StepsEntitiesView);
  const canCreate = useHasPermission(PERMISSIONS.StepsEntitiesCreate);
  const canEdit = useHasPermission(PERMISSIONS.StepsEntitiesEdit);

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

  if (!canView) return <NoAccessCard />;

  return (
    <div>
      <PageHeader
        pageTitle="Manage Steps Entity"
        actions={
          canCreate
            ? [
                <Button variant="default" key="add-entity" onClick={handleAdd}>
                  <PlusIcon />
                  Add Entity
                </Button>,
              ]
            : undefined
        }
      />

      <ManageStepsEntityDT onEdit={handleEdit} canEdit={canEdit} />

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
