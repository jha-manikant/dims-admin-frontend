"use client";

import {
  createManageStepsUsersColumns,
  manageStepsUsersDummyData,
  StepsUser,
} from "@/components/manage-steps-users/manageStepsUsersUtils";
import { useState } from "react";
import { DataTable } from "../common/data-table/DataTable";
import type { Column } from "../common/data-table/types";

interface IManageStepsUsersDTProps {
  onEdit: (user: StepsUser) => void;
  canEdit: boolean;
}

function ManageStepsUsersDT({ onEdit, canEdit }: IManageStepsUsersDTProps) {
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

  const handleColumnAction = (action: string, row: StepsUser) => {
    if (action === "edit") {
      onEdit(row);
    }
  };

  return (
    <div>
      <DataTable
        title={`${manageStepsUsersDummyData.length} Users`}
        selectedItemName="User"
        columns={
          createManageStepsUsersColumns(handleColumnAction, {
            canEdit,
          }) as unknown as Column<Record<string, unknown>>[]
        }
        data={
          manageStepsUsersDummyData as unknown as Record<string, unknown>[]
        }
        showActions={false}
        onSort={handleSort}
        sortColumn={sortColumn}
        showCheckbox={false}
        sortDirection={sortDirection}
        onRowAction={() => {}}
        itemsPerPage={itemsPerPage}
        currentPage={currentPage}
        totalItems={manageStepsUsersDummyData.length}
        onPageChange={setCurrentPage}
        onItemsPerPageChange={setItemsPerPage}
        onSearch={() => {}}
      />
    </div>
  );
}

export default ManageStepsUsersDT;
