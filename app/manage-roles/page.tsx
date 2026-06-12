"use client";
import NoAccessCard from "@/components/auth/NoAccessCard";
import PageHeader from "@/components/common/PageHeader";
import AddEditRoleDrawer from "@/components/manage-roles/addEditRoleDrawer/AddEditRoleDrawer";
import ManageRolesDT from "@/components/manage-roles/ManageRolesDT";
import { ManageRole } from "@/components/manage-roles/manageRolesUtils";
import { Button } from "@/components/ui/button";
import { useHasPermission } from "@/contexts/AuthContext";
import { PERMISSIONS } from "@/lib/auth/permissions";
import { PlusIcon } from "lucide-react";
import { useState } from "react";

function ManageRolesPage() {
  const [isOpen, setIsOpen] = useState(false);
  const [mode, setMode] = useState<"add" | "edit">("add");
  const [selectedRow, setSelectedRow] = useState<ManageRole | undefined>();

  const canView = useHasPermission(PERMISSIONS.CourtRolesView);
  const canCreate = useHasPermission(PERMISSIONS.CourtRolesCreate);
  const canEdit = useHasPermission(PERMISSIONS.CourtRolesEdit);

  const handleAdd = () => {
    setSelectedRow(undefined);
    setMode("add");
    setIsOpen(true);
  };

  const handleEdit = (row: ManageRole) => {
    setSelectedRow(row);
    setMode("edit");
    setIsOpen(true);
  };

  if (!canView) return <NoAccessCard />;

  return (
    <div>
      <PageHeader
        pageTitle="Manage Roles"
        actions={
          canCreate
            ? [
                <Button variant="default" key="add-role" onClick={handleAdd}>
                  <PlusIcon />
                  Add Role
                </Button>,
              ]
            : undefined
        }
      />
      <ManageRolesDT onEdit={handleEdit} canEdit={canEdit} />
      <AddEditRoleDrawer
        isOpen={isOpen}
        onClose={() => setIsOpen(false)}
        mode={mode}
        defaultValues={selectedRow}
      />
    </div>
  );
}

export default ManageRolesPage;
