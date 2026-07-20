"use client";

import { ConfirmDialog } from "@/components/common/ConfirmDialog";
import { DataTable } from "@/components/common/data-table/DataTable";
import {
  createManageDataPointsColumns,
  MappingRowAction,
} from "@/components/manage-data-points/manageDataPointsUtils";
import { DataPointMappingEntity } from "@/lib/dims/mappings";
import { useState } from "react";

interface ManageDataPointsDTProps {
  mappings: DataPointMappingEntity[];
  onView: (row: DataPointMappingEntity) => void;
  onEdit: (row: DataPointMappingEntity) => void;
  onDelete: (id: string) => void;
}

function ManageDataPointsDT({
  mappings,
  onView,
  onEdit,
  onDelete,
}: ManageDataPointsDTProps) {
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);
  const [sortColumn, setSortColumn] = useState<string | undefined>();
  const [sortDirection, setSortDirection] = useState<"asc" | "desc" | null>(
    null
  );
  const [pendingDelete, setPendingDelete] =
    useState<DataPointMappingEntity | null>(null);

  const handleSort = (columnKey: string, direction: "asc" | "desc" | null) => {
    setSortColumn(columnKey);
    setSortDirection(direction);
  };

  const handleRowAction = (
    action: MappingRowAction,
    row: DataPointMappingEntity
  ) => {
    if (action === "view") onView(row);
    else if (action === "edit") onEdit(row);
    else if (action === "delete") setPendingDelete(row);
  };

  const confirmDelete = () => {
    if (!pendingDelete) return;
    onDelete(pendingDelete.id);
  };

  return (
    <>
      <DataTable
        title="Mapping List"
        selectedItemName="Mapping"
        columns={createManageDataPointsColumns(handleRowAction)}
        data={mappings as unknown as Record<string, unknown>[]}
        showActions={false}
        showCheckbox={false}
        onSort={handleSort}
        sortColumn={sortColumn}
        sortDirection={sortDirection}
        itemsPerPage={itemsPerPage}
        currentPage={currentPage}
        totalItems={mappings.length}
        onPageChange={setCurrentPage}
        onItemsPerPageChange={setItemsPerPage}
        onSearch={() => {}}
      />

      <ConfirmDialog
        isOpen={!!pendingDelete}
        onClose={() => setPendingDelete(null)}
        onConfirm={confirmDelete}
        title="Delete Mapping"
        description={`Are you sure you want to delete "${
          pendingDelete?.mappingName ?? ""
        }"? This action cannot be undone.`}
        confirmLabel="Delete"
        variant="destructive"
      />
    </>
  );
}

export default ManageDataPointsDT;
