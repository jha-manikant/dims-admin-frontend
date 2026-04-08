"use client";

import { DataTable } from "@/components/common/data-table/DataTable";
import StatusFilterButton from "@/components/common/StatusFilterButton";
import { Button } from "@/components/ui/button";
import { PlusIcon } from "lucide-react";
import { useMemo, useState } from "react";
import { STATUS_FILTER_OPTIONS } from "../sharedOptions";
import AddEditAssayDrawer from "./AddEditAssayDrawer";
import {
  assaysDummyData,
  createAssaysColumns,
  type Assay,
} from "./assaysUtils";

export default function AssaysTab() {
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [drawerState, setDrawerState] = useState<{
    open: boolean;
    mode: "add" | "edit";
    row?: Assay;
  }>({ open: false, mode: "add" });

  const filteredData = useMemo(() => {
    if (statusFilter === "all") return assaysDummyData;
    return assaysDummyData.filter((row) => row.status === statusFilter);
  }, [statusFilter]);

  const handleRowAction = (action: string, row: Assay) => {
    if (action === "edit") {
      setDrawerState({ open: true, mode: "edit", row });
    }
  };

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <StatusFilterButton
          options={STATUS_FILTER_OPTIONS}
          value={statusFilter}
          onChange={setStatusFilter}
        />
        <Button onClick={() => setDrawerState({ open: true, mode: "add" })}>
          <PlusIcon />
          Add Assays
        </Button>
      </div>

      <DataTable
        title="Manage LCMS Assays"
        selectedItemName="Assay"
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        columns={createAssaysColumns(handleRowAction) as any}
        data={filteredData as unknown as Record<string, unknown>[]}
        showActions={false}
        showCheckbox={false}
        emptyMessage="No data available in table"
        onRowAction={() => null}
        totalItems={filteredData.length}
        onPageChange={() => {}}
        onItemsPerPageChange={() => {}}
        onSearch={() => {}}
      />

      <AddEditAssayDrawer
        isOpen={drawerState.open}
        onClose={() => setDrawerState({ open: false, mode: "add" })}
        mode={drawerState.mode}
        defaultValues={drawerState.row}
      />
    </div>
  );
}
