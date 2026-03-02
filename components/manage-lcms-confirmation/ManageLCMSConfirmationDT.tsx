import {
  createManageLCMSColumns,
  handleAddLCMSLab,
  manageLCMSDummyData,
} from "@/components/manage-lcms-confirmation/manageLCMSConfirmationUtils";
import { useState } from "react";
import { DataTable } from "../common/data-table/DataTable";

function ManageLCMSConfirmationDT() {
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

  const handleRowAction = (action: string, row: unknown) => {
    console.log("Action:", action, "on row:", row);
  };

  return (
    <div>
      <DataTable
        title={`${manageLCMSDummyData.length} Labs`}
        selectedItemName="Lab"
        columns={createManageLCMSColumns(handleRowAction)}
        data={manageLCMSDummyData}
        showActions={false}
        onSort={handleSort}
        sortColumn={sortColumn}
        showCheckbox={false}
        sortDirection={sortDirection}
        onRowAction={handleAddLCMSLab}
        itemsPerPage={itemsPerPage}
        currentPage={currentPage}
        totalItems={manageLCMSDummyData.length}
        onPageChange={setCurrentPage}
        onItemsPerPageChange={setItemsPerPage}
        onSearch={() => {}}
      />
    </div>
  );
}

export default ManageLCMSConfirmationDT;
