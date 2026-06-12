"use client";

import NoAccessCard from "@/components/auth/NoAccessCard";
import PageHeader from "@/components/common/PageHeader";
import AddEditStepsUserDrawer from "@/components/manage-steps-users/addEditStepsUserDrawer/AddEditStepsUserDrawer";
import ManageStepsUsersDT from "@/components/manage-steps-users/ManageStepsUsersDT";
import type { StepsUser } from "@/components/manage-steps-users/manageStepsUsersUtils";
import { Button } from "@/components/ui/button";
import { useHasPermission } from "@/contexts/AuthContext";
import { PERMISSIONS } from "@/lib/auth/permissions";
import { PlusIcon } from "lucide-react";
import { useState } from "react";

function ManageStepsUsersPage() {
  const canView = useHasPermission(PERMISSIONS.StepsUsersView);
  const canCreate = useHasPermission(PERMISSIONS.StepsUsersCreate);
  const canEdit = useHasPermission(PERMISSIONS.StepsUsersEdit);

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

  if (!canView) return <NoAccessCard />;

  return (
    <div>
      <PageHeader
        pageTitle="Manage Steps Users"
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

      <ManageStepsUsersDT onEdit={handleEdit} canEdit={canEdit} />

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
