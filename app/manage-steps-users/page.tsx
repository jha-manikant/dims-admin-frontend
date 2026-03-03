"use client";

import AddEditStepsUserDrawer from "@/components/manage-steps-users/addEditStepsUserDrawer/AddEditStepsUserDrawer";
import type { StepsUser } from "@/components/manage-steps-users/manageStepsUsersUtils";
import ManageStepsUsersDT from "@/components/manage-steps-users/ManageStepsUsersDT";
import PageHeader from "@/components/common/PageHeader";
import { Button } from "@/components/ui/button";
import { PlusIcon } from "lucide-react";
import { useState } from "react";

function ManageStepsUsersPage() {
  const [isOpen, setIsOpen] = useState(false);
  const [mode, setMode] = useState<"add" | "edit">("add");
  const [selectedUser, setSelectedUser] = useState<StepsUser | null>(null);

  const handleAdd = () => {
    setSelectedUser(null);
    setMode("add");
    setIsOpen(true);
  };

  const handleEdit = (user: StepsUser) => {
    setSelectedUser(user);
    setMode("edit");
    setIsOpen(true);
  };

  return (
    <div>
      <PageHeader
        pageTitle="Manage Steps Users"
        actions={[
          <Button variant="default" key="add-user" onClick={handleAdd}>
            <PlusIcon />
            Add User
          </Button>,
        ]}
      />

      <ManageStepsUsersDT onEdit={handleEdit} />

      <AddEditStepsUserDrawer
        isOpen={isOpen}
        onClose={() => setIsOpen(false)}
        mode={mode}
        defaultValues={
          selectedUser
            ? { entityId: selectedUser.entity, status: true }
            : undefined
        }
      />
    </div>
  );
}

export default ManageStepsUsersPage;
