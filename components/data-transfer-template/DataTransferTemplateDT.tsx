"use client";

import { ConfirmDialog } from "@/components/common/ConfirmDialog";
import { DataTable } from "@/components/common/data-table/DataTable";
import { Button } from "@/components/ui/button";
import { useState } from "react";
import {
  createTemplateColumns,
  DataTransferTemplate,
  TemplateRowAction,
} from "./dataTransferTemplateUtils";

interface DataTransferTemplateDTProps {
  data: DataTransferTemplate[];
  isLoading: boolean;
  isError: boolean;
  onRetry: () => void;
  /** Loads the template into the wizard for editing. */
  onEdit: (row: DataTransferTemplate) => void;
  /** Loads the template into the wizard as a new, unsaved copy. */
  onCopy: (row: DataTransferTemplate) => void;
  onDelete: (id: string) => void;
  /** Whether the current user can add/edit/copy/delete. */
  canManage: boolean;
}

function DataTransferTemplateDT({
  data,
  isLoading,
  isError,
  onRetry,
  onEdit,
  onCopy,
  onDelete,
  canManage,
}: DataTransferTemplateDTProps) {
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);
  const [sortColumn, setSortColumn] = useState<string | undefined>();
  const [sortDirection, setSortDirection] = useState<"asc" | "desc" | null>(
    null
  );
  const [pendingDelete, setPendingDelete] =
    useState<DataTransferTemplate | null>(null);

  const handleSort = (columnKey: string, direction: "asc" | "desc" | null) => {
    setSortColumn(columnKey);
    setSortDirection(direction);
  };

  const handleRowAction = (
    action: TemplateRowAction,
    row: DataTransferTemplate
  ) => {
    if (action === "copy") onCopy(row);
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
        <p className="font-medium">Couldn’t load templates.</p>
        <p className="mt-0.5 text-xs text-red-600">
          Something went wrong fetching the template list. Please try again.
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
        title="Template List"
        selectedItemName="Template"
        columns={createTemplateColumns(handleRowAction, {
          canCopy: canManage,
          canEdit: canManage,
          canDelete: canManage,
        })}
        data={data as unknown as Record<string, unknown>[]}
        showActions={false}
        showCheckbox={false}
        isLoading={isLoading}
        emptyMessage="No templates yet. Complete the steps above to save your first one."
        onSort={handleSort}
        sortColumn={sortColumn}
        sortDirection={sortDirection}
        itemsPerPage={itemsPerPage}
        currentPage={currentPage}
        totalItems={data.length}
        onPageChange={setCurrentPage}
        onItemsPerPageChange={setItemsPerPage}
        onSearch={() => {}}
      />

      <ConfirmDialog
        isOpen={!!pendingDelete}
        onClose={() => setPendingDelete(null)}
        onConfirm={confirmDelete}
        title="Delete Template"
        description={`Are you sure you want to delete "${
          pendingDelete?.templateName ?? ""
        }"? This action cannot be undone.`}
        confirmLabel="Delete"
        variant="destructive"
      />
    </>
  );
}

export default DataTransferTemplateDT;
