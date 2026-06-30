"use client";

import { ConfirmDialog } from "@/components/common/ConfirmDialog";
import { DataTable } from "@/components/common/data-table/DataTable";
import { useToast } from "@/components/common/toast/useToast";
import { Button } from "@/components/ui/button";
import { PlusIcon } from "lucide-react";
import { Dispatch, SetStateAction, useState } from "react";
import {
  createTemplateColumns,
  DataTransferTemplate,
  TemplateRowAction,
} from "./dataTransferTemplateUtils";

interface DataTransferTemplateDTProps {
  /** The templates to list; owned by the parent so saved templates persist. */
  data: DataTransferTemplate[];
  /** Updates the templates list (copy/delete and external saves flow through this). */
  onDataChange: Dispatch<SetStateAction<DataTransferTemplate[]>>;
  /** Invoked by the "Add Template" button (e.g. to focus/reset the wizard). */
  onAdd?: () => void;
  /** Invoked when a row's Edit action is chosen. */
  onEdit?: (row: DataTransferTemplate) => void;
}

function DataTransferTemplateDT({
  data,
  onDataChange,
  onAdd,
  onEdit,
}: DataTransferTemplateDTProps) {
  const { toast, toastSuccess } = useToast();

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
    if (action === "copy") {
      // "Copy" duplicates an existing template.
      const duplicate: DataTransferTemplate = {
        ...row,
        id: `${row.id}-copy-${data.length + 1}`,
        templateName: `${row.templateName} (Copy)`,
      };
      onDataChange((prev) => [duplicate, ...prev]);
      toastSuccess("Template copied", `"${row.templateName}" was duplicated.`);
      return;
    }

    if (action === "edit") {
      if (onEdit) {
        onEdit(row);
      } else {
        toast({
          variant: "default",
          title: "Edit Template",
          description: "Editing will be available in an upcoming step.",
        });
      }
      return;
    }

    if (action === "delete") {
      setPendingDelete(row);
    }
  };

  const confirmDelete = () => {
    if (!pendingDelete) return;
    onDataChange((prev) => prev.filter((t) => t.id !== pendingDelete.id));
    toastSuccess(
      "Template deleted",
      `"${pendingDelete.templateName}" was removed.`
    );
  };

  const handleAdd = () => {
    if (onAdd) {
      onAdd();
    } else {
      toast({
        variant: "default",
        title: "Add Template",
        description:
          "Use the Template Details form above to create a template.",
      });
    }
  };

  return (
    <>
      <DataTable
        title="Template List"
        selectedItemName="Template"
        actionTop={
          [
            // <Button variant="default" key="add-template" onClick={handleAdd}>
            //   <PlusIcon />
            //   Add Template
            // </Button>,
          ]
        }
        columns={createTemplateColumns(handleRowAction)}
        data={data as unknown as Record<string, unknown>[]}
        showActions={false}
        showCheckbox={false}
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
