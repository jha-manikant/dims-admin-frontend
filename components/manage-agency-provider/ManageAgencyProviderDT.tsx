"use client";

import {
  AgencyProvider,
  createManageAgencyProviderColumns,
  manageAgencyProviderDummyData,
} from "@/components/manage-agency-provider/manageAgencyProviderUtils";
import { useState } from "react";
import { DataTable } from "../common/data-table/DataTable";
import type { Column } from "../common/data-table/types";

interface IManageAgencyProviderDTProps {
  onEdit: (row: AgencyProvider) => void;
  canEdit?: boolean;
}

function ManageAgencyProviderDT({
  onEdit,
  canEdit,
}: IManageAgencyProviderDTProps) {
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

  const handleColumnAction = (action: string, row: AgencyProvider) => {
    if (action === "edit") {
      onEdit(row);
    }
  };

  return (
    <div>
      <DataTable
        title={`${manageAgencyProviderDummyData.length} Agencies/Providers`}
        selectedItemName="Agency/Provider"
        columns={
          createManageAgencyProviderColumns(handleColumnAction, {
            canEdit,
          }) as unknown as Column<Record<string, unknown>>[]
        }
        data={
          manageAgencyProviderDummyData as unknown as Record<string, unknown>[]
        }
        showActions={false}
        onSort={handleSort}
        sortColumn={sortColumn}
        showCheckbox={false}
        sortDirection={sortDirection}
        onRowAction={() => {}}
        itemsPerPage={itemsPerPage}
        currentPage={currentPage}
        totalItems={manageAgencyProviderDummyData.length}
        onPageChange={setCurrentPage}
        onItemsPerPageChange={setItemsPerPage}
        onSearch={() => {}}
      />
    </div>
  );
}

export default ManageAgencyProviderDT;
