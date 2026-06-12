"use client";

import {
  createManageRolesColumns,
  ManageRole,
  manageRolesDummyData,
} from "@/components/manage-roles/manageRolesUtils";
import { useState } from "react";
import { DataTable } from "../common/data-table/DataTable";

interface ManageRolesDTProps {
  onEdit: (row: ManageRole) => void;
  canEdit: boolean;
}

function ManageRolesDT({ onEdit, canEdit }: ManageRolesDTProps) {
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);
  const [sortColumn, setSortColumn] = useState<string | undefined>();
  const [sortDirection, setSortDirection] = useState<"asc" | "desc" | null>(
    null
  );

  const handleSort = (columnKey: string, direction: "asc" | "desc" | null) => {
    setSortColumn(columnKey);
    setSortDirection(direction);
  };

  const handleColumnAction = (action: string, row: ManageRole) => {
    if (action === "edit") onEdit(row);
  };

  return (
    <div>
      <DataTable<Record<string, unknown>>
        title={`${manageRolesDummyData.length} Roles`}
        selectedItemName="Role"
        columns={createManageRolesColumns(onEdit, { canEdit })}
        data={manageRolesDummyData as unknown as Record<string, unknown>[]}
        showActions={false}
        onSort={handleSort}
        sortColumn={sortColumn}
        showCheckbox={false}
        sortDirection={sortDirection}
        onRowAction={(row, action) =>
          handleColumnAction(action, row as unknown as ManageRole)
        }
        itemsPerPage={itemsPerPage}
        currentPage={currentPage}
        totalItems={manageRolesDummyData.length}
        onPageChange={setCurrentPage}
        onItemsPerPageChange={setItemsPerPage}
        onSearch={() => {}}
      />
    </div>
  );
}

export default ManageRolesDT;
