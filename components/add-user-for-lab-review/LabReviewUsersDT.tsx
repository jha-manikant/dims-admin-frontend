import {
  createLabReviewUsersColumns,
  handleAddLabReviewUser,
  labReveiwUsersDummyData,
} from "@/components/add-user-for-lab-review/addUserForLabReviewUtils";
import { useState } from "react";
import { DataTable } from "../common/data-table/DataTable";

function LabReviewUsersDT() {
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

  const handleRowAction = (row: unknown, action: string) => {
    console.log("Action:", action, "on row:", row);
  };

  return (
    <div>
      <DataTable
        title={`${labReveiwUsersDummyData.length} Users`}
        selectedItemName="Documents"
        columns={createLabReviewUsersColumns(handleAddLabReviewUser)}
        data={labReveiwUsersDummyData}
        showActions={false}
        onSort={handleSort}
        sortColumn={sortColumn}
        showCheckbox={false}
        sortDirection={sortDirection}
        onRowAction={handleRowAction}
        itemsPerPage={itemsPerPage}
        currentPage={currentPage}
        totalItems={labReveiwUsersDummyData.length}
        onPageChange={setCurrentPage}
        onItemsPerPageChange={setItemsPerPage}
        onSearch={() => {}}
      />
    </div>
  );
}

export default LabReviewUsersDT;
