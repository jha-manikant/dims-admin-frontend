"use client";
import LabReviewUsersDT from "@/components/add-user-for-lab-review/LabReviewUsersDT";
import PageHeader from "@/components/common/PageHeader";
import { Button } from "@/components/ui/button";
import { PlusIcon } from "lucide-react";

function AddUserForLabReviewPage() {
  return (
    <div>
      <PageHeader
        pageTitle="Manage Sure App Users"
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
      <LabReviewUsersDT />
    </div>
  );
}

export default AddUserForLabReviewPage;
