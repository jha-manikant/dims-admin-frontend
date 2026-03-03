"use client";

import AddEditUserDrawer from "@/components/add-user-for-lab-review/addEditUserDrawer/AddEditUserDrawer";
import type { LabReviewUser } from "@/components/add-user-for-lab-review/addUserForLabReviewUtils";
import LabReviewUsersDT from "@/components/add-user-for-lab-review/LabReviewUsersDT";
import PageHeader from "@/components/common/PageHeader";
import { Button } from "@/components/ui/button";
import { PlusIcon } from "lucide-react";
import { useState } from "react";

function AddUserForLabReviewPage() {
  const [isOpen, setIsOpen] = useState(false);
  const [mode, setMode] = useState<"add" | "edit">("add");
  const [selectedUser, setSelectedUser] = useState<LabReviewUser | null>(null);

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

  return (
    <div>
      <PageHeader
        pageTitle="Manage Sure App Users"
        actions={[
          <Button key="add-user" onClick={handleAdd}>
            <PlusIcon />
            Add User
          </Button>,
        ]}
      />

      <LabReviewUsersDT onEdit={handleEdit} />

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
