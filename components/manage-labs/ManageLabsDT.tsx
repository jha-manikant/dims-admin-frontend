import {
  createManageLabsColumns,
  handleAddLab,
  manageLabsDummyData,
} from "@/components/manage-labs/manageLabsUtils";
import { useState } from "react";
import { DataTable } from "../common/data-table/DataTable";

function ManageLabsDT() {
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
        title={`${manageLabsDummyData.length} Labs`}
        selectedItemName="Lab"
        columns={createManageLabsColumns(handleRowAction)}
        data={manageLabsDummyData}
        showActions={false}
        onSort={handleSort}
        sortColumn={sortColumn}
        showCheckbox={false}
        sortDirection={sortDirection}
        onRowAction={handleAddLab}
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
