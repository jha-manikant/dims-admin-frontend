"use client";
import { useState } from "react";
import ManageRolesDT from "@/components/manage-roles/ManageRolesDT";
import PageHeader from "@/components/common/PageHeader";
import { Button } from "@/components/ui/button";
import { PlusIcon } from "lucide-react";
import AddEditRoleDrawer from "@/components/manage-roles/addEditRoleDrawer/AddEditRoleDrawer";
import { ManageRole } from "@/components/manage-roles/manageRolesUtils";

function ManageRolesPage() {
  const [isOpen, setIsOpen] = useState(false);
  const [mode, setMode] = useState<"add" | "edit">("add");
  const [selectedRow, setSelectedRow] = useState<ManageRole | undefined>();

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

  return (
    <div>
      <PageHeader
        pageTitle="Manage Roles"
        actions={[
          <Button variant="default" key="add-role" onClick={handleAdd}>
            <PlusIcon />
            Add Role
          </Button>,
        ]}
      />
      <ManageRolesDT onEdit={handleEdit} />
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
