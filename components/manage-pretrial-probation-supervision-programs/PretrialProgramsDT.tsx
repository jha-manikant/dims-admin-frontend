import {
  createPretrialProgramsColumns,
  handleAddPretrialProgram,
  pretrialProgramsDummyData,
} from "@/components/manage-pretrial-probation-supervision-programs/managePretrialProgramsUtils";
import { useState } from "react";
import { DataTable } from "../common/data-table/DataTable";

function PretrialProgramsDT() {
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
        title={`${pretrialProgramsDummyData.length} Programs`}
        selectedItemName="Program"
        columns={createPretrialProgramsColumns(handleRowAction)}
        data={pretrialProgramsDummyData}
        showActions={false}
        onSort={handleSort}
        sortColumn={sortColumn}
        showCheckbox={false}
        sortDirection={sortDirection}
        onRowAction={handleAddPretrialProgram}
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
