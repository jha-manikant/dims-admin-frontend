import {
  createManageUsersColumns,
  handleAddUser,
  manageUsersDummyData,
} from "@/components/manage-users/manageUsersUtils";
import { useState } from "react";
import { DataTable } from "../common/data-table/DataTable";

function ManageUsersDT() {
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
        title={`${manageUsersDummyData.length} Users`}
        selectedItemName="User"
        columns={createManageUsersColumns()}
        data={manageUsersDummyData}
        showActions={false}
        onSort={handleSort}
        sortColumn={sortColumn}
        showCheckbox={false}
        sortDirection={sortDirection}
        onRowAction={handleAddUser}
        itemsPerPage={itemsPerPage}
        currentPage={currentPage}
        totalItems={manageUsersDummyData.length}
        onPageChange={setCurrentPage}
        onItemsPerPageChange={setItemsPerPage}
        onSearch={() => {}}
      />
    </div>
  );
}

export default ManageUsersDT;
