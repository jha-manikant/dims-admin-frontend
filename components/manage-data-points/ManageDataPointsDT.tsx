"use client";

import { ConfirmDialog } from "@/components/common/ConfirmDialog";
import { DataTable } from "@/components/common/data-table/DataTable";
import {
  createManageDataPointsColumns,
  MappingRowAction,
} from "@/components/manage-data-points/manageDataPointsUtils";
import { Button } from "@/components/ui/button";
import { DataPointMappingSummary } from "@/lib/dims/mappings";
import { useState } from "react";

interface ManageDataPointsDTProps {
  mappings: DataPointMappingSummary[];
  isLoading: boolean;
  isError: boolean;
  onRetry: () => void;
  onView: (row: DataPointMappingSummary) => void;
  onEdit: (row: DataPointMappingSummary) => void;
  onDelete: (id: string) => void;
  /** Whether the current user can edit/delete (drives the row actions). */
  canManage: boolean;
}

function ManageDataPointsDT({
  mappings,
  isLoading,
  isError,
  onRetry,
  onView,
  onEdit,
  onDelete,
  canManage,
}: ManageDataPointsDTProps) {
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);
  const [sortColumn, setSortColumn] = useState<string | undefined>();
  const [sortDirection, setSortDirection] = useState<"asc" | "desc" | null>(
    null
  );
  const [pendingDelete, setPendingDelete] =
    useState<DataPointMappingSummary | null>(null);

  const handleSort = (columnKey: string, direction: "asc" | "desc" | null) => {
    setSortColumn(columnKey);
    setSortDirection(direction);
  };

  const handleRowAction = (
    action: MappingRowAction,
    row: DataPointMappingSummary
  ) => {
    if (action === "view") onView(row);
    else if (action === "edit") onEdit(row);
    else if (action === "delete") setPendingDelete(row);
  };

  const confirmDelete = () => {
    if (!pendingDelete) return;
    onDelete(pendingDelete.id);
  };

  if (isError) {
    return (
      <div className="rounded-lg border border-red-100 bg-red-50 px-4 py-6 text-sm text-red-700">
        <p className="font-medium">Couldn’t load mappings.</p>
        <p className="mt-0.5 text-xs text-red-600">
          Something went wrong fetching the mapping list. Please try again.
        </p>
        <Button variant="outline" className="mt-3" onClick={onRetry}>
          Retry
        </Button>
      </div>
    );
  }

  return (
    <>
      <DataTable
        title="Mapping List"
        selectedItemName="Mapping"
        columns={createManageDataPointsColumns(handleRowAction, {
          canView: true,
          canEdit: canManage,
          canDelete: canManage,
        })}
        data={mappings as unknown as Record<string, unknown>[]}
        showActions={false}
        showCheckbox={false}
        isLoading={isLoading}
        emptyMessage="No mappings yet. Click “Add a Mapping” to create one."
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
