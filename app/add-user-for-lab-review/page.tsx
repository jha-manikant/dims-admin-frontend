"use client";

import AddEditUserDrawer from "@/components/add-user-for-lab-review/addEditUserDrawer/AddEditUserDrawer";
import type { LabReviewUser } from "@/components/add-user-for-lab-review/addUserForLabReviewUtils";
import LabReviewUsersDT from "@/components/add-user-for-lab-review/LabReviewUsersDT";
import NoAccessCard from "@/components/auth/NoAccessCard";
import PageHeader from "@/components/common/PageHeader";
import { Button } from "@/components/ui/button";
import { useHasPermission } from "@/contexts/AuthContext";
import { PERMISSIONS } from "@/lib/auth/permissions";
import { PlusIcon } from "lucide-react";
import { useState } from "react";

function AddUserForLabReviewPage() {
  const [isOpen, setIsOpen] = useState(false);
  const [mode, setMode] = useState<"add" | "edit">("add");
  const [selectedUser, setSelectedUser] = useState<LabReviewUser | null>(null);

  const canView = useHasPermission(PERMISSIONS.LabReviewUsersView);
  const canCreate = useHasPermission(PERMISSIONS.LabReviewUsersCreate);
  const canEdit = useHasPermission(PERMISSIONS.LabReviewUsersEdit);

  const handleAdd = () => {
    setSelectedUser(null);
    setMode("add");
    setIsOpen(true);
  };

  const handleEdit = (user: LabReviewUser) => {
    setSelectedUser(user);
    setMode("edit");
    setIsOpen(true);
  };

  if (!canView) return <NoAccessCard />;

  return (
    <div>
      <PageHeader
        pageTitle="Manage Sure App Users"
        actions={
          canCreate
            ? [
                <Button key="add-user" onClick={handleAdd}>
                  <PlusIcon />
                  Add User
                </Button>,
              ]
            : undefined
        }
      />

      <LabReviewUsersDT onEdit={handleEdit} canEdit={canEdit} />

      <AddEditUserDrawer
        isOpen={isOpen}
        onClose={() => setIsOpen(false)}
        mode={mode}
        defaultValues={selectedUser ?? undefined}
      />
    </div>
  );
}

export default AddUserForLabReviewPage;
