"use client";

import {
  createLabReviewUsersColumns,
  labReveiwUsersDummyData,
  LabReviewUser,
} from "@/components/add-user-for-lab-review/addUserForLabReviewUtils";
import { ConfirmDialog } from "@/components/common/ConfirmDialog";
import { useState } from "react";
import { DataTable } from "../common/data-table/DataTable";
import type { Column } from "../common/data-table/types";

interface ILabReviewUsersDTProps {
  onEdit: (user: LabReviewUser) => void;
  canEdit: boolean;
}

function LabReviewUsersDT({ onEdit, canEdit }: ILabReviewUsersDTProps) {
  const [data, setData] = useState<LabReviewUser[]>(labReveiwUsersDummyData);
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);
  const [sortColumn, setSortColumn] = useState<string | undefined>();
  const [sortDirection, setSortDirection] = useState<"asc" | "desc" | null>(
    null
  );
  const [pendingToggleRow, setPendingToggleRow] =
    useState<LabReviewUser | null>(null);

  const handleSort = (columnKey: string, direction: "asc" | "desc" | null) => {
    setSortColumn(columnKey);
    setSortDirection(direction);
  };

  const handleColumnAction = (action: string, row: LabReviewUser) => {
    if (action === "edit") {
      onEdit(row);
    } else if (action === "toggle-status") {
      setPendingToggleRow(row);
    }
  };

  const handleConfirmToggle = () => {
    if (!pendingToggleRow) return;
    setData((prev) =>
      prev.map((u) =>
        u.id === pendingToggleRow.id ? { ...u, isActive: !u.isActive } : u
      )
    );
  };

  return (
    <div>
      <DataTable
        title={`${data.length} Users`}
        selectedItemName="Documents"
        columns={
          createLabReviewUsersColumns(handleColumnAction, {
            canEdit,
          }) as unknown as Column<Record<string, unknown>>[]
        }
        data={data as unknown as Record<string, unknown>[]}
        showActions={false}
        onSort={handleSort}
        sortColumn={sortColumn}
        showCheckbox={false}
        sortDirection={sortDirection}
        onRowAction={() => {}}
        itemsPerPage={itemsPerPage}
        currentPage={currentPage}
        totalItems={data.length}
        onPageChange={setCurrentPage}
        onItemsPerPageChange={setItemsPerPage}
        onSearch={() => {}}
      />

      <ConfirmDialog
        isOpen={pendingToggleRow !== null}
        onClose={() => setPendingToggleRow(null)}
        onConfirm={handleConfirmToggle}
        title={pendingToggleRow?.isActive ? "Deactivate User" : "Activate User"}
        description={
          pendingToggleRow?.isActive
            ? `Are you sure you want to deactivate ${pendingToggleRow.firstName} ${pendingToggleRow.lastName}?`
            : `Are you sure you want to activate ${pendingToggleRow?.firstName} ${pendingToggleRow?.lastName}?`
        }
        confirmLabel={pendingToggleRow?.isActive ? "Deactivate" : "Activate"}
        variant={pendingToggleRow?.isActive ? "destructive" : "default"}
      />
    </div>
  );
}

export default LabReviewUsersDT;
