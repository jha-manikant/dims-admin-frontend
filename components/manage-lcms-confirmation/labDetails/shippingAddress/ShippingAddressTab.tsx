"use client";

import { DataTable } from "@/components/common/data-table/DataTable";
import { Button } from "@/components/ui/button";
import { PlusIcon } from "lucide-react";
import { useState } from "react";
import AddEditShippingAddressDrawer from "./AddEditShippingAddressDrawer";
import {
  createShippingAddressColumns,
  shippingAddressDummyData,
  type ShippingAddress,
} from "./shippingAddressUtils";

export default function ShippingAddressTab() {
  const [drawerState, setDrawerState] = useState<{
    open: boolean;
    mode: "add" | "edit";
    row?: ShippingAddress;
  }>({ open: false, mode: "add" });

  const handleRowAction = (action: string, row: ShippingAddress) => {
    if (action === "edit") {
      setDrawerState({ open: true, mode: "edit", row });
    } else if (action === "delete") {
      console.log("Delete shipping address:", row);
    }
  };

  return (
    <div className="flex flex-col gap-4">
      <div className="flex justify-end">
        <Button onClick={() => setDrawerState({ open: true, mode: "add" })}>
          <PlusIcon />
          Add Shipping Address
        </Button>
      </div>

      <DataTable
        title="Manage LCMS Shipping Address"
        selectedItemName="Shipping Address"
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        columns={createShippingAddressColumns(handleRowAction) as any}
        data={shippingAddressDummyData as unknown as Record<string, unknown>[]}
        showActions={false}
        showCheckbox={false}
        emptyMessage="No data available in table"
        onRowAction={() => null}
        totalItems={shippingAddressDummyData.length}
        onPageChange={() => {}}
        onItemsPerPageChange={() => {}}
        onSearch={() => {}}
      />

      <AddEditShippingAddressDrawer
        isOpen={drawerState.open}
        onClose={() => setDrawerState({ open: false, mode: "add" })}
        mode={drawerState.mode}
        defaultValues={drawerState.row}
      />
    </div>
  );
}
