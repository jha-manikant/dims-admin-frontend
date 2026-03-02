import {
  createManageStepsUsersColumns,
  handleAddStepsUser,
  manageStepsUsersDummyData,
} from "@/components/manage-steps-users/manageStepsUsersUtils";
import { useState } from "react";
import { DataTable } from "../common/data-table/DataTable";

function ManageStepsUsersDT() {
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
        title={`${manageStepsUsersDummyData.length} Users`}
        selectedItemName="User"
        columns={createManageStepsUsersColumns(handleRowAction)}
        data={manageStepsUsersDummyData}
        showActions={false}
        onSort={handleSort}
        sortColumn={sortColumn}
        showCheckbox={false}
        sortDirection={sortDirection}
        onRowAction={handleAddStepsUser}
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
