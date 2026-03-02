import {
  createManageAgencyProviderColumns,
  handleAddAgencyProvider,
  manageAgencyProviderDummyData,
} from "@/components/manage-agency-provider/manageAgencyProviderUtils";
import { useState } from "react";
import { DataTable } from "../common/data-table/DataTable";

function ManageAgencyProviderDT() {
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

  return (
    <div>
      <DataTable
        title={`${manageAgencyProviderDummyData.length} Agencies/Providers`}
        selectedItemName="Agency/Provider"
        columns={createManageAgencyProviderColumns()}
        data={manageAgencyProviderDummyData}
        showActions={false}
        onSort={handleSort}
        sortColumn={sortColumn}
        showCheckbox={false}
        sortDirection={sortDirection}
        onRowAction={handleAddAgencyProvider}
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
