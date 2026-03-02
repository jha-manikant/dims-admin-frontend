"use client";
import ManageStepsUsersDT from "@/components/manage-steps-users/ManageStepsUsersDT";
import PageHeader from "@/components/common/PageHeader";
import { Button } from "@/components/ui/button";
import { PlusIcon } from "lucide-react";

function ManageStepsUsersPage() {
  return (
    <div>
      <PageHeader
        pageTitle="Manage Steps Users"
        actions={[
          <Button
            variant="default"
            key="add-user"
            onClick={() => {
              alert("Add User");
            }}
          >
            <PlusIcon />
            Add User
          </Button>,
        ]}
      />
      <ManageStepsUsersDT />
    </div>
  );
}

export default ManageStepsUsersPage;
