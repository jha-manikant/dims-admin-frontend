"use client";

import { useState } from "react";
import PageHeader from "@/components/common/PageHeader";
import { Button } from "@/components/ui/button";
import { PlusIcon } from "lucide-react";
import AnalyticsPooledUsersDT from "@/components/analytics-pooled-users/AnalyticsPooledUsersDT";
import AddEditPooledUserDrawer from "@/components/analytics-pooled-users/addEditPooledUserDrawer/AddEditPooledUserDrawer";
import { PooledUser } from "@/components/analytics-pooled-users/analyticsPooledUsersUtils";

function AnalyticsPooledUsersPage() {
  const [isOpen, setIsOpen] = useState(false);
  const [mode, setMode] = useState<"add" | "edit">("add");
  const [selectedRow, setSelectedRow] = useState<PooledUser | undefined>();

  const handleAdd = () => {
    setSelectedRow(undefined);
    setMode("add");
    setIsOpen(true);
  };

  const handleEdit = (row: PooledUser) => {
    setSelectedRow(row);
    setMode("edit");
    setIsOpen(true);
  };

  return (
    <div>
      <PageHeader
        pageTitle="Analytics Pooled Users"
        actions={[
          <Button variant="default" key="add-user" onClick={handleAdd}>
            <PlusIcon />
            Add User
          </Button>,
        ]}
      />

      <AnalyticsPooledUsersDT onEdit={handleEdit} />

      <AddEditPooledUserDrawer
        isOpen={isOpen}
        onClose={() => setIsOpen(false)}
        mode={mode}
        defaultValues={selectedRow}
      />
    </div>
  );
}

export default AnalyticsPooledUsersPage;
