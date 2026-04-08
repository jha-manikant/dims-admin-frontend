"use client";

import { DataTable } from "@/components/common/data-table/DataTable";
import StatusFilterButton from "@/components/common/StatusFilterButton";
import { Button } from "@/components/ui/button";
import { PlusIcon } from "lucide-react";
import { useMemo, useState } from "react";
import { STATUS_FILTER_OPTIONS } from "../sharedOptions";
import AddEditPanelDrawer from "./AddEditPanelDrawer";
import {
  createPanelsColumns,
  panelsDummyData,
  type Panel,
} from "./panelsUtils";

export default function PanelsTab() {
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [drawerState, setDrawerState] = useState<{
    open: boolean;
    mode: "add" | "edit";
    row?: Panel;
  }>({ open: false, mode: "add" });

  const filteredData = useMemo(() => {
    if (statusFilter === "all") return panelsDummyData;
    return panelsDummyData.filter((row) => row.status === statusFilter);
  }, [statusFilter]);

  const handleRowAction = (action: string, row: Panel) => {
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
          Add Panels
        </Button>
      </div>

      <DataTable
        title="Manage LCMS Panels"
        selectedItemName="Panel"
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        columns={createPanelsColumns(handleRowAction) as any}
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

      <AddEditPanelDrawer
        isOpen={drawerState.open}
        onClose={() => setDrawerState({ open: false, mode: "add" })}
        mode={drawerState.mode}
        defaultValues={drawerState.row}
      />
    </div>
  );
}
