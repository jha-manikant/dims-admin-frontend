"use client";

import NoAccessCard from "@/components/auth/NoAccessCard";
import PageHeader from "@/components/common/PageHeader";
import AddEditUserDrawer from "@/components/manage-users/addEditUserDrawer/AddEditUserDrawer";
import ManageUsersDT from "@/components/manage-users/ManageUsersDT";
import type { ManageUser } from "@/components/manage-users/manageUsersUtils";
import { Button } from "@/components/ui/button";
import { useHasPermission } from "@/contexts/AuthContext";
import { PERMISSIONS } from "@/lib/auth/permissions";
import { PlusIcon } from "lucide-react";
import { useState } from "react";

function ManageUsersPage() {
  const canView = useHasPermission(PERMISSIONS.TreatmentCourtUsersView);
  const canCreate = useHasPermission(PERMISSIONS.TreatmentCourtUsersCreate);
  const canEdit = useHasPermission(PERMISSIONS.TreatmentCourtUsersEdit);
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

  if (!canView) return <NoAccessCard />;

  return (
    <div>
      <PageHeader
        pageTitle="Manage Users"
        actions={
          canCreate
            ? [
                <Button variant="default" key="add-user" onClick={handleAdd}>
                  <PlusIcon />
                  Add User
                </Button>,
              ]
            : undefined
        }
      />

      <ManageUsersDT onEdit={handleEdit} canEdit={canEdit} />

      <AddEditUserDrawer
        isOpen={isOpen}
        onClose={() => setIsOpen(false)}
        mode={mode}
        defaultValues={
          selectedUser ? { role: selectedUser.userType } : undefined
        }
      />
    </div>
  );
}

export default ManageUsersPage;
