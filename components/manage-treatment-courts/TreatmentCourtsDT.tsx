import {
  createTreatmentCourtsColumns,
  handleAddCourt,
  treatmentCourtsDummyData,
} from "@/components/manage-treatment-courts/manageTreatmentCourtsUtils";
import { useState } from "react";
import { DataTable } from "../common/data-table/DataTable";

function TreatmentCourtsDT() {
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
        title={`${treatmentCourtsDummyData.length} Courts`}
        selectedItemName="Court"
        columns={createTreatmentCourtsColumns(handleRowAction)}
        data={treatmentCourtsDummyData}
        showActions={false}
        onSort={handleSort}
        sortColumn={sortColumn}
        showCheckbox={false}
        sortDirection={sortDirection}
        onRowAction={handleAddCourt}
        itemsPerPage={itemsPerPage}
        currentPage={currentPage}
        totalItems={treatmentCourtsDummyData.length}
        onPageChange={setCurrentPage}
        onItemsPerPageChange={setItemsPerPage}
        onSearch={() => {}}
      />
    </div>
  );
}

export default TreatmentCourtsDT;
