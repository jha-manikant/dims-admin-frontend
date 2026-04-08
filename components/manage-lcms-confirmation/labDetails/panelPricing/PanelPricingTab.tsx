"use client";

import { DataTable } from "@/components/common/data-table/DataTable";
import IconButton from "@/components/common/IconButton";
import StatusFilterButton from "@/components/common/StatusFilterButton";
import { Button } from "@/components/ui/button";
import { DownloadIcon, PlusIcon } from "lucide-react";
import { useMemo, useState } from "react";
import { STATUS_FILTER_OPTIONS } from "../sharedOptions";
import AddEditPanelPricingDrawer from "./AddEditPanelPricingDrawer";
import {
  createPanelPricingColumns,
  panelPricingDummyData,
  type PanelPricing,
} from "./panelPricingUtils";

export default function PanelPricingTab() {
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [drawerState, setDrawerState] = useState<{
    open: boolean;
    mode: "add" | "edit";
    row?: PanelPricing;
  }>({ open: false, mode: "add" });

  const filteredData = useMemo(() => {
    if (statusFilter === "all") return panelPricingDummyData;
    return panelPricingDummyData.filter((row) => row.status === statusFilter);
  }, [statusFilter]);

  const handleRowAction = (action: string, row: PanelPricing) => {
    if (action === "edit") {
      setDrawerState({ open: true, mode: "edit", row });
    }
  };

  const handleDownload = () => {
    console.log("Download panel pricing");
  };

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <IconButton
            icon={DownloadIcon}
            iconSize={18}
            color="teal"
            tooltip="Download"
            onClick={handleDownload}
          />
          <StatusFilterButton
            options={STATUS_FILTER_OPTIONS}
            value={statusFilter}
            onChange={setStatusFilter}
          />
        </div>
        <Button onClick={() => setDrawerState({ open: true, mode: "add" })}>
          <PlusIcon />
          Add Panel Pricing
        </Button>
      </div>

      <DataTable
        title="Manage LCMS Panel Pricing"
        selectedItemName="Panel Pricing"
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        columns={createPanelPricingColumns(handleRowAction) as any}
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

      <AddEditPanelPricingDrawer
        isOpen={drawerState.open}
        onClose={() => setDrawerState({ open: false, mode: "add" })}
        mode={drawerState.mode}
        defaultValues={drawerState.row}
        panelOptions={[]}
      />
    </div>
  );
}
