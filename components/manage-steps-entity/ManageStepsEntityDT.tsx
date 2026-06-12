"use client";

import {
  createManageStepsEntityColumns,
  manageStepsEntityDummyData,
  StepsEntity,
} from "@/components/manage-steps-entity/manageStepsEntityUtils";
import { useState } from "react";
import { DataTable } from "../common/data-table/DataTable";
import type { Column } from "../common/data-table/types";

interface IManageStepsEntityDTProps {
  onEdit: (entity: StepsEntity) => void;
  canEdit: boolean;
}

function ManageStepsEntityDT({ onEdit, canEdit }: IManageStepsEntityDTProps) {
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

  const handleColumnAction = (action: string, row: StepsEntity) => {
    if (action === "edit") {
      onEdit(row);
    }
  };

  return (
    <div>
      <DataTable
        title={`${manageStepsEntityDummyData.length} Entities`}
        selectedItemName="Entity"
        columns={
          createManageStepsEntityColumns(handleColumnAction, {
            canEdit,
          }) as unknown as Column<Record<string, unknown>>[]
        }
        data={
          manageStepsEntityDummyData as unknown as Record<string, unknown>[]
        }
        showActions={false}
        onSort={handleSort}
        sortColumn={sortColumn}
        showCheckbox={false}
        sortDirection={sortDirection}
        onRowAction={() => {}}
        itemsPerPage={itemsPerPage}
        currentPage={currentPage}
        totalItems={manageStepsEntityDummyData.length}
        onPageChange={setCurrentPage}
        onItemsPerPageChange={setItemsPerPage}
        onSearch={() => {}}
      />
    </div>
  );
}

export default ManageStepsEntityDT;
