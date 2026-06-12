"use client";

import {
  createManageLabsColumns,
  manageLabsDummyData,
  ManageLab,
} from "@/components/manage-labs/manageLabsUtils";
import { useState } from "react";
import { DataTable } from "../common/data-table/DataTable";
import type { Column } from "../common/data-table/types";

interface IManageLabsDTProps {
  onEdit: (lab: ManageLab) => void;
  canEdit: boolean;
}

function ManageLabsDT({ onEdit, canEdit }: IManageLabsDTProps) {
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

  const handleColumnAction = (action: string, row: ManageLab) => {
    if (action === "edit") {
      onEdit(row);
    }
  };

  return (
    <div>
      <DataTable
        title={`${manageLabsDummyData.length} Labs`}
        selectedItemName="Lab"
        columns={
          createManageLabsColumns(handleColumnAction, {
            canEdit,
          }) as unknown as Column<Record<string, unknown>>[]
        }
        data={manageLabsDummyData as unknown as Record<string, unknown>[]}
        showActions={false}
        onSort={handleSort}
        sortColumn={sortColumn}
        showCheckbox={false}
        sortDirection={sortDirection}
        onRowAction={() => {}}
        itemsPerPage={itemsPerPage}
        currentPage={currentPage}
        totalItems={manageLabsDummyData.length}
        onPageChange={setCurrentPage}
        onItemsPerPageChange={setItemsPerPage}
        onSearch={() => {}}
      />
    </div>
  );
}

export default ManageLabsDT;
