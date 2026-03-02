import {
  createManageStepsEntityColumns,
  handleAddStepsEntity,
  manageStepsEntityDummyData,
} from "@/components/manage-steps-entity/manageStepsEntityUtils";
import { useState } from "react";
import { DataTable } from "../common/data-table/DataTable";

function ManageStepsEntityDT() {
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
        title={`${manageStepsEntityDummyData.length} Entities`}
        selectedItemName="Entity"
        columns={createManageStepsEntityColumns(handleRowAction)}
        data={manageStepsEntityDummyData}
        showActions={false}
        onSort={handleSort}
        sortColumn={sortColumn}
        showCheckbox={false}
        sortDirection={sortDirection}
        onRowAction={handleAddStepsEntity}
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
