import {
  createTreatmentCourtsColumns,
  treatmentCourtsDummyData,
  type TreatmentCourt,
} from "@/components/manage-treatment-courts/manageTreatmentCourtsUtils";
import { useState } from "react";
import { DataTable } from "../common/data-table/DataTable";

interface Props {
  onEdit: (court: TreatmentCourt) => void;
  onMapJudge: (court: TreatmentCourt) => void;
}

function TreatmentCourtsDT({ onEdit, onMapJudge }: Props) {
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

  const handleRowAction = (action: string, row: TreatmentCourt) => {
    if (action === "edit") {
      onEdit(row);
    } else if (action === "map-judge") {
      onMapJudge(row);
    }
  };

  return (
    <div>
      <DataTable
        title={`${treatmentCourtsDummyData.length} Courts`}
        selectedItemName="Court"
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        columns={createTreatmentCourtsColumns(handleRowAction) as any}
        data={treatmentCourtsDummyData as unknown as Record<string, unknown>[]}
        showActions={false}
        onSort={handleSort}
        sortColumn={sortColumn}
        showCheckbox={false}
        sortDirection={sortDirection}
        onRowAction={() => null}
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
