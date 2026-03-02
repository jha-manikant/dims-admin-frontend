"use client";
import ManageUsersDT from "@/components/manage-users/ManageUsersDT";
import PageHeader from "@/components/common/PageHeader";
import { Button } from "@/components/ui/button";
import { PlusIcon } from "lucide-react";

function ManageUsersPage() {
  return (
    <div>
      <PageHeader
        pageTitle="Manage Users"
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
      <ManageUsersDT />
    </div>
  );
}

export default ManageUsersPage;
