"use client";

import NoAccessCard from "@/components/auth/NoAccessCard";
import PageHeader from "@/components/common/PageHeader";
import AddEditLabDrawer from "@/components/manage-labs/addEditLabDrawer/AddEditLabDrawer";
import ManageLabsDT from "@/components/manage-labs/ManageLabsDT";
import type { ManageLab } from "@/components/manage-labs/manageLabsUtils";
import { Button } from "@/components/ui/button";
import { useHasPermission } from "@/contexts/AuthContext";
import { PERMISSIONS } from "@/lib/auth/permissions";
import { PlusIcon } from "lucide-react";
import { useState } from "react";

function ManageLabsPage() {
  const canView = useHasPermission(PERMISSIONS.LabsView);
  const canCreate = useHasPermission(PERMISSIONS.LabsCreate);
  const canEdit = useHasPermission(PERMISSIONS.LabsEdit);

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

  if (!canView) return <NoAccessCard />;

  return (
    <div>
      <PageHeader
        pageTitle="Manage Labs"
        actions={
          canCreate
            ? [
                <Button variant="default" key="add-lab" onClick={handleAdd}>
                  <PlusIcon />
                  Add Lab
                </Button>,
              ]
            : undefined
        }
      />

      <ManageLabsDT onEdit={handleEdit} canEdit={canEdit} />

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
