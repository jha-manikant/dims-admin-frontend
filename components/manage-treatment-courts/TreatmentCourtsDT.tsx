import {
  createTreatmentCourtsColumns,
  treatmentCourtsDummyData,
  type TreatmentCourt,
} from "@/components/manage-treatment-courts/manageTreatmentCourtsUtils";
import { useState } from "react";
import { DataTable } from "../common/data-table/DataTable";
import type { Column } from "../common/data-table/types";

interface Props {
  onEdit: (court: TreatmentCourt) => void;
  onMapJudge: (court: TreatmentCourt) => void;
  canEdit?: boolean;
  canMapJudge?: boolean;
}

function TreatmentCourtsDT({ onEdit, onMapJudge, canEdit, canMapJudge }: Props) {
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
        columns={
          createTreatmentCourtsColumns(handleRowAction, {
            canEdit,
            canMapJudge,
          }) as unknown as Column<Record<string, unknown>>[]
        }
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
