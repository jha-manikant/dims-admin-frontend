"use client";

import AddEditUserDrawer from "@/components/manage-users/addEditUserDrawer/AddEditUserDrawer";
import type { ManageUser } from "@/components/manage-users/manageUsersUtils";
import ManageUsersDT from "@/components/manage-users/ManageUsersDT";
import PageHeader from "@/components/common/PageHeader";
import { Button } from "@/components/ui/button";
import { PlusIcon } from "lucide-react";
import { useState } from "react";

function ManageUsersPage() {
  const [isOpen, setIsOpen] = useState(false);
  const [mode, setMode] = useState<"add" | "edit">("add");
  const [selectedUser, setSelectedUser] = useState<ManageUser | null>(null);

  const handleAdd = () => {
    setSelectedUser(null);
    setMode("add");
    setIsOpen(true);
  };

  const handleEdit = (user: ManageUser) => {
    setSelectedUser(user);
    setMode("edit");
    setIsOpen(true);
  };

  return (
    <div>
      <PageHeader
        pageTitle="Manage Users"
        actions={[
          <Button variant="default" key="add-user" onClick={handleAdd}>
            <PlusIcon />
            Add User
          </Button>,
        ]}
      />

      <ManageUsersDT onEdit={handleEdit} />

      <AddEditUserDrawer
        isOpen={isOpen}
        onClose={() => setIsOpen(false)}
        mode={mode}
        defaultValues={
          selectedUser
            ? { role: selectedUser.userType }
            : undefined
        }
      />
    </div>
  );
}

export default ManageUsersPage;
