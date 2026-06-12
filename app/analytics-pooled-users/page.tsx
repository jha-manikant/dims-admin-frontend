"use client";

import AnalyticsPooledUsersDT from "@/components/analytics-pooled-users/AnalyticsPooledUsersDT";
import AddEditPooledUserDrawer from "@/components/analytics-pooled-users/addEditPooledUserDrawer/AddEditPooledUserDrawer";
import { PooledUser } from "@/components/analytics-pooled-users/analyticsPooledUsersUtils";
import NoAccessCard from "@/components/auth/NoAccessCard";
import PageHeader from "@/components/common/PageHeader";
import { Button } from "@/components/ui/button";
import { useHasPermission } from "@/contexts/AuthContext";
import { PERMISSIONS } from "@/lib/auth/permissions";
import { PlusIcon } from "lucide-react";
import { useState } from "react";

function AnalyticsPooledUsersPage() {
  const [isOpen, setIsOpen] = useState(false);
  const [mode, setMode] = useState<"add" | "edit">("add");
  const [selectedRow, setSelectedRow] = useState<PooledUser | undefined>();

  const canView = useHasPermission(PERMISSIONS.AnalyticsPooledUsersView);
  const canCreate = useHasPermission(PERMISSIONS.AnalyticsPooledUsersCreate);
  const canEdit = useHasPermission(PERMISSIONS.AnalyticsPooledUsersEdit);
  const canDelete = useHasPermission(PERMISSIONS.AnalyticsPooledUsersDelete);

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

  if (!canView) return <NoAccessCard />;

  return (
    <div>
      <PageHeader
        pageTitle="Analytics Pooled Users"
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

      <AnalyticsPooledUsersDT
        onEdit={handleEdit}
        canEdit={canEdit}
        canDelete={canDelete}
      />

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
