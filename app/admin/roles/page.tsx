"use client";

import AddEditRoleDrawer from "@/components/admin/roles/AddEditRoleDrawer";
import AdminRolesDT from "@/components/admin/roles/AdminRolesDT";
import NoAccessCard from "@/components/auth/NoAccessCard";
import { ConfirmDialog } from "@/components/common/ConfirmDialog";
import PageHeader from "@/components/common/PageHeader";
import { useToast } from "@/components/common/toast/useToast";
import { Button } from "@/components/ui/button";
import { useHasPermission } from "@/contexts/AuthContext";
import { deleteRole, listRoles } from "@/lib/api/roles";
import type { RoleListItem } from "@/lib/api/types";
import { PERMISSIONS } from "@/lib/auth/permissions";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { PlusIcon } from "lucide-react";
import { useState } from "react";

export default function AdminRolesPage() {
  const canView = useHasPermission(PERMISSIONS.RolesView);
  const canManage = useHasPermission(PERMISSIONS.RolesManage);
  const queryClient = useQueryClient();
  const { toastError, toastSuccess } = useToast();

  const [drawerOpen, setDrawerOpen] = useState(false);
  const [mode, setMode] = useState<"add" | "edit">("add");
  const [selectedRoleId, setSelectedRoleId] = useState<string | null>(null);
  const [pendingDelete, setPendingDelete] = useState<RoleListItem | null>(null);

  const { data: roles = [], isLoading } = useQuery({
    queryKey: ["roles"],
    queryFn: listRoles,
    enabled: canView,
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => deleteRole(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["roles"] });
      toastSuccess("Role deleted");
      setPendingDelete(null);
    },
    onError: (error) => {
      toastError(error, "Failed to delete role");
      setPendingDelete(null);
    },
  });

  const handleAdd = () => {
    setSelectedRoleId(null);
    setMode("add");
    setDrawerOpen(true);
  };

  const handleEdit = (row: RoleListItem) => {
    setSelectedRoleId(row.id);
    setMode("edit");
    setDrawerOpen(true);
  };

  if (!canView) {
    return <NoAccessCard message="You don't have permission to view roles." />;
  }

  return (
    <div>
      <PageHeader
        pageTitle="Roles & Permissions"
        actions={
          canManage
            ? [
                <Button variant="default" key="add-role" onClick={handleAdd}>
                  <PlusIcon />
                  Add Role
                </Button>,
              ]
            : undefined
        }
      />

      <AdminRolesDT
        roles={roles}
        isLoading={isLoading}
        canManage={canManage}
        onEdit={handleEdit}
        onDelete={setPendingDelete}
      />

      <AddEditRoleDrawer
        isOpen={drawerOpen}
        mode={mode}
        roleId={selectedRoleId}
        canManage={canManage}
        onClose={() => setDrawerOpen(false)}
      />

      <ConfirmDialog
        isOpen={!!pendingDelete}
        onClose={() => setPendingDelete(null)}
        onConfirm={() =>
          pendingDelete && deleteMutation.mutate(pendingDelete.id)
        }
        title="Delete Role"
        description={`Delete the "${pendingDelete?.name}" role? This removes it from all assigned users and cannot be undone.`}
        confirmLabel="Delete"
        cancelLabel="Cancel"
        variant="destructive"
      />
    </div>
  );
}
