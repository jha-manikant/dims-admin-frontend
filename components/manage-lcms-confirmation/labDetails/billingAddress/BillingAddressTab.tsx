"use client";

import { DataTable } from "@/components/common/data-table/DataTable";
import { Button } from "@/components/ui/button";
import { PlusIcon } from "lucide-react";
import { useState } from "react";
import AddEditBillingAddressDrawer from "./AddEditBillingAddressDrawer";
import {
  billingAddressDummyData,
  createBillingAddressColumns,
  type BillingAddress,
} from "./billingAddressUtils";

export default function BillingAddressTab() {
  const [drawerState, setDrawerState] = useState<{
    open: boolean;
    mode: "add" | "edit";
    row?: BillingAddress;
  }>({ open: false, mode: "add" });

  const handleRowAction = (action: string, row: BillingAddress) => {
    if (action === "edit") {
      setDrawerState({ open: true, mode: "edit", row });
    } else if (action === "delete") {
      console.log("Delete billing address:", row);
    }
  };

  return (
    <div className="flex flex-col gap-4">
      <div className="flex justify-end">
        <Button onClick={() => setDrawerState({ open: true, mode: "add" })}>
          <PlusIcon />
          Add Billing Address
        </Button>
      </div>

      <DataTable
        title="Manage LCMS Billing Address"
        selectedItemName="Billing Address"
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        columns={createBillingAddressColumns(handleRowAction) as any}
        data={billingAddressDummyData as unknown as Record<string, unknown>[]}
        showActions={false}
        showCheckbox={false}
        emptyMessage="No data available in table"
        onRowAction={() => null}
        totalItems={billingAddressDummyData.length}
        onPageChange={() => {}}
        onItemsPerPageChange={() => {}}
        onSearch={() => {}}
      />

      <AddEditBillingAddressDrawer
        isOpen={drawerState.open}
        onClose={() => setDrawerState({ open: false, mode: "add" })}
        mode={drawerState.mode}
        defaultValues={drawerState.row}
      />
    </div>
  );
}
