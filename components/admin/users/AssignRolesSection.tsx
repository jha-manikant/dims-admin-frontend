"use client";

import { TransferList, type TransferListItem } from "@/components/common/TransferList";
import { useToast } from "@/components/common/toast/useToast";
import { ME_QUERY_KEY } from "@/contexts/AuthContext";
import { assignRoles, revokeRole } from "@/lib/api/users";
import type { AdminUserDetail, RoleListItem } from "@/lib/api/types";
import { useMutation, useQueryClient } from "@tanstack/react-query";

interface AssignRolesSectionProps {
  user: AdminUserDetail;
  allRoles: RoleListItem[];
  /** True when the signed-in user is editing their own roles. */
  isSelf: boolean;
}

export default function AssignRolesSection({
  user,
  allRoles,
  isSelf,
}: AssignRolesSectionProps) {
  const queryClient = useQueryClient();
  const { toastError, toastSuccess } = useToast();

  // Only active roles are assignable; the user's current roles are pre-selected.
  const availableItems: TransferListItem[] = allRoles
    .filter((r) => r.isActive)
    .map((r) => ({ id: r.id, label: r.name }));

  const selectedItems: TransferListItem[] = user.roles.map((r) => ({
    id: r.id,
    label: r.name,
  }));

  const mutation = useMutation({
    mutationFn: async (next: TransferListItem[]) => {
      const currentIds = new Set(user.roles.map((r) => r.id));
      const nextIds = new Set(next.map((i) => i.id));
      const toAdd = [...nextIds].filter((id) => !currentIds.has(id));
      const toRemove = [...currentIds].filter((id) => !nextIds.has(id));

      if (toAdd.length > 0) await assignRoles(user.id, toAdd);
      for (const roleId of toRemove) await revokeRole(user.id, roleId);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["user", user.id] });
      queryClient.invalidateQueries({ queryKey: ["users"] });
      if (isSelf) queryClient.invalidateQueries({ queryKey: ME_QUERY_KEY });
      toastSuccess("Roles updated");
    },
    onError: (error) => toastError(error, "Failed to update roles"),
  });

  return (
    <div className="flex flex-col gap-2">
      <h3 className="text-sm font-semibold text-gray-900">Assigned Roles</h3>
      <TransferList
        availableItems={availableItems}
        selectedItems={selectedItems}
        onSelectionChange={(next) => mutation.mutate(next)}
        availableTitle="Available Roles"
        selectedTitle="Assigned Roles"
      />
      {mutation.isPending && (
        <p className="text-xs text-gray-400">Saving…</p>
      )}
    </div>
  );
}
