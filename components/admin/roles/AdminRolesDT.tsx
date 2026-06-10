"use client";

import { DataTable } from "@/components/common/data-table/DataTable";
import type { RoleListItem } from "@/lib/api/types";
import { useState } from "react";
import { createAdminRolesColumns } from "./adminRolesUtils";

interface AdminRolesDTProps {
  roles: RoleListItem[];
  isLoading: boolean;
  canManage: boolean;
  onEdit: (row: RoleListItem) => void;
  onDelete: (row: RoleListItem) => void;
}

export default function AdminRolesDT({
  roles,
  isLoading,
  canManage,
  onEdit,
  onDelete,
}: AdminRolesDTProps) {
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(25);

  return (
    <DataTable<Record<string, unknown>>
      title={`${roles.length} Roles`}
      selectedItemName="Role"
      columns={createAdminRolesColumns({ onEdit, onDelete, canManage })}
      data={roles as unknown as Record<string, unknown>[]}
      rowKey={(row) => (row as unknown as RoleListItem).id}
      showCheckbox={false}
      showActions={false}
      isLoading={isLoading}
      itemsPerPage={itemsPerPage}
      currentPage={currentPage}
      totalItems={roles.length}
      onPageChange={setCurrentPage}
      onItemsPerPageChange={setItemsPerPage}
      emptyMessage="No roles found"
    />
  );
}
