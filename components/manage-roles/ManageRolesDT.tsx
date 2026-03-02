import {
  createManageRolesColumns,
  handleAddRole,
  manageRolesDummyData,
} from "@/components/manage-roles/manageRolesUtils";
import { useState } from "react";
import { DataTable } from "../common/data-table/DataTable";

function ManageRolesDT() {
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
        title={`${manageRolesDummyData.length} Roles`}
        selectedItemName="Role"
        columns={createManageRolesColumns()}
        data={manageRolesDummyData}
        showActions={false}
        onSort={handleSort}
        sortColumn={sortColumn}
        showCheckbox={false}
        sortDirection={sortDirection}
        onRowAction={handleAddRole}
        itemsPerPage={itemsPerPage}
        currentPage={currentPage}
        totalItems={manageRolesDummyData.length}
        onPageChange={setCurrentPage}
        onItemsPerPageChange={setItemsPerPage}
        onSearch={() => {}}
      />
    </div>
  );
}

export default ManageRolesDT;
