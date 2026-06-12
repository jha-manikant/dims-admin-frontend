"use client";

import {
  createManageUsersColumns,
  manageUsersDummyData,
  ManageUser,
} from "@/components/manage-users/manageUsersUtils";
import { useState } from "react";
import { DataTable } from "../common/data-table/DataTable";
import type { Column } from "../common/data-table/types";

interface IManageUsersDTProps {
  onEdit: (user: ManageUser) => void;
  canEdit?: boolean;
}

function ManageUsersDT({ onEdit, canEdit }: IManageUsersDTProps) {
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

  const handleColumnAction = (action: string, row: ManageUser) => {
    if (action === "edit") {
      onEdit(row);
    }
  };

  return (
    <div>
      <DataTable
        title={`${manageUsersDummyData.length} Users`}
        selectedItemName="User"
        columns={
          createManageUsersColumns(handleColumnAction, {
            canEdit,
          }) as unknown as Column<Record<string, unknown>>[]
        }
        data={manageUsersDummyData as unknown as Record<string, unknown>[]}
        showActions={false}
        onSort={handleSort}
        sortColumn={sortColumn}
        showCheckbox={false}
        sortDirection={sortDirection}
        onRowAction={() => {}}
        itemsPerPage={itemsPerPage}
        currentPage={currentPage}
        totalItems={manageUsersDummyData.length}
        onPageChange={setCurrentPage}
        onItemsPerPageChange={setItemsPerPage}
        onSearch={() => {}}
      />
    </div>
  );
}

export default ManageUsersDT;
