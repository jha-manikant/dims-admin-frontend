"use client";

import { ConfirmDialog } from "@/components/common/ConfirmDialog";
import { DataTable } from "@/components/common/data-table/DataTable";
import { useToast } from "@/components/common/toast/useToast";
import { Button } from "@/components/ui/button";
import {
  createDataOnboardingColumns,
  DataOnboardingRecord,
  OnboardingRowAction,
} from "@/components/data-onboarding/dataOnboardingUtils";
import { PlusIcon } from "lucide-react";
import { useState } from "react";

interface DataOnboardingDTProps {
  data: DataOnboardingRecord[];
  onAdd: () => void;
  onEdit: (row: DataOnboardingRecord) => void;
  onReschedule: (id: string) => void;
  onDelete: (id: string) => void;
}

function DataOnboardingDT({
  data,
  onAdd,
  onEdit,
  onReschedule,
  onDelete,
}: DataOnboardingDTProps) {
  const { toastSuccess } = useToast();

  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);
  const [sortColumn, setSortColumn] = useState<string | undefined>();
  const [sortDirection, setSortDirection] = useState<"asc" | "desc" | null>(
    null
  );
  const [pendingDelete, setPendingDelete] =
    useState<DataOnboardingRecord | null>(null);
  const [pendingReschedule, setPendingReschedule] =
    useState<DataOnboardingRecord | null>(null);

  const handleSort = (columnKey: string, direction: "asc" | "desc" | null) => {
    setSortColumn(columnKey);
    setSortDirection(direction);
  };

  const handleRowAction = (
    action: OnboardingRowAction,
    row: DataOnboardingRecord
  ) => {
    if (action === "edit") {
      onEdit(row);
      return;
    }
    if (action === "reschedule") {
      setPendingReschedule(row);
      return;
    }
    if (action === "delete") {
      setPendingDelete(row);
    }
  };

  const confirmReschedule = () => {
    if (!pendingReschedule) return;
    onReschedule(pendingReschedule.id);
    toastSuccess(
      "Run rescheduled",
      `"${pendingReschedule.entityName}" will be onboarded again.`
    );
  };

  const confirmDelete = () => {
    if (!pendingDelete) return;
    onDelete(pendingDelete.id);
    toastSuccess(
      "Onboarding deleted",
      `"${pendingDelete.entityName}" was removed.`
    );
  };

  return (
    <>
      <DataTable
        title="Data Onboarding Grid"
        selectedItemName="Record"
        actionTop={[
          <Button variant="default" key="add-onboarding" onClick={onAdd}>
            <PlusIcon />
            Add New
          </Button>,
        ]}
        columns={createDataOnboardingColumns(handleRowAction)}
        data={data as unknown as Record<string, unknown>[]}
        rowKey={(row) => (row as unknown as DataOnboardingRecord).id}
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
        emptyMessage="No onboarding records found"
      />

      <ConfirmDialog
        isOpen={!!pendingReschedule}
        onClose={() => setPendingReschedule(null)}
        onConfirm={confirmReschedule}
        title="Reschedule Run"
        description={`Are you sure? This will delete previously transferred data for "${
          pendingReschedule?.entityName ?? ""
        }" and run onboarding again.`}
        confirmLabel="Yes"
        cancelLabel="No"
      />

      <ConfirmDialog
        isOpen={!!pendingDelete}
        onClose={() => setPendingDelete(null)}
        onConfirm={confirmDelete}
        title="Delete Data Onboarding?"
        description={`This will remove the onboarding record for "${
          pendingDelete?.entityName ?? ""
        }". This action cannot be undone.`}
        confirmLabel="Yes"
        cancelLabel="No"
        variant="destructive"
      />
    </>
  );
}

export default DataOnboardingDT;
