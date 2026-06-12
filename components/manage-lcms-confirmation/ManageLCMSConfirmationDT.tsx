import {
  createManageLCMSColumns,
  handleAddLCMSLab,
  manageLCMSDummyData,
  type LCMSLab,
} from "@/components/manage-lcms-confirmation/manageLCMSConfirmationUtils";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { DataTable } from "../common/data-table/DataTable";

interface Props {
  canEdit: boolean;
}

function ManageLCMSConfirmationDT({ canEdit }: Props) {
  const router = useRouter();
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

  const handleRowAction = (action: string, row: LCMSLab) => {
    if (action === "view") {
      router.push(`/manage-lcms-confirmation/${row.id}`);
      return;
    }
    console.log("Action:", action, "on row:", row);
  };

  return (
    <div>
      <DataTable
        title={`${manageLCMSDummyData.length} Labs`}
        selectedItemName="Lab"
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        columns={createManageLCMSColumns(handleRowAction, { canEdit }) as any}
        data={manageLCMSDummyData as unknown as Record<string, unknown>[]}
        showActions={false}
        onSort={handleSort}
        sortColumn={sortColumn}
        showCheckbox={false}
        sortDirection={sortDirection}
        onRowAction={handleAddLCMSLab}
        itemsPerPage={itemsPerPage}
        currentPage={currentPage}
        totalItems={manageLCMSDummyData.length}
        onPageChange={setCurrentPage}
        onItemsPerPageChange={setItemsPerPage}
        onSearch={() => {}}
      />
    </div>
  );
}

export default ManageLCMSConfirmationDT;
