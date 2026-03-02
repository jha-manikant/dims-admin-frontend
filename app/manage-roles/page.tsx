"use client";
import ManageRolesDT from "@/components/manage-roles/ManageRolesDT";
import PageHeader from "@/components/common/PageHeader";
import { Button } from "@/components/ui/button";
import { PlusIcon } from "lucide-react";

function ManageRolesPage() {
  return (
    <div>
      <PageHeader
        pageTitle="Manage Roles"
        actions={[
          <Button
            variant="default"
            key="add-role"
            onClick={() => {
              alert("Add Role");
            }}
          >
            <PlusIcon />
            Add Role
          </Button>,
        ]}
      />
      <ManageRolesDT />
    </div>
  );
}

export default ManageRolesPage;
