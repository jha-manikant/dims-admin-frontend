"use client";

import {
  createPretrialProgramsColumns,
  pretrialProgramsDummyData,
  PretrialProgram,
} from "@/components/manage-pretrial-probation-supervision-programs/managePretrialProgramsUtils";
import { useState } from "react";
import { DataTable } from "../common/data-table/DataTable";
import type { Column } from "../common/data-table/types";

interface IPretrialProgramsDTProps {
  onEdit: (program: PretrialProgram) => void;
  canEdit: boolean;
}

function PretrialProgramsDT({ onEdit, canEdit }: IPretrialProgramsDTProps) {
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

  const handleColumnAction = (action: string, row: PretrialProgram) => {
    if (action === "edit") {
      onEdit(row);
    }
  };

  return (
    <div>
      <DataTable
        title={`${pretrialProgramsDummyData.length} Programs`}
        selectedItemName="Program"
        columns={
          createPretrialProgramsColumns(handleColumnAction, {
            canEdit,
          }) as unknown as Column<Record<string, unknown>>[]
        }
        data={pretrialProgramsDummyData as unknown as Record<string, unknown>[]}
        showActions={false}
        onSort={handleSort}
        sortColumn={sortColumn}
        showCheckbox={false}
        sortDirection={sortDirection}
        onRowAction={() => {}}
        itemsPerPage={itemsPerPage}
        currentPage={currentPage}
        totalItems={pretrialProgramsDummyData.length}
        onPageChange={setCurrentPage}
        onItemsPerPageChange={setItemsPerPage}
        onSearch={() => {}}
      />
    </div>
  );
}

export default PretrialProgramsDT;
