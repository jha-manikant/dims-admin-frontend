"use client";

import { DataTable } from "@/components/common/data-table/DataTable";
import { Button } from "@/components/ui/button";
import { PlusIcon } from "lucide-react";
import { useState } from "react";
import AddEditContactDrawer from "./AddEditContactDrawer";
import {
  contactsDummyData,
  createContactsColumns,
  type Contact,
} from "./contactsUtils";

export default function ContactsTab() {
  const [drawerState, setDrawerState] = useState<{
    open: boolean;
    mode: "add" | "edit";
    row?: Contact;
  }>({ open: false, mode: "add" });

  const handleRowAction = (action: string, row: Contact) => {
    if (action === "edit") {
      setDrawerState({ open: true, mode: "edit", row });
    } else if (action === "delete") {
      console.log("Delete contact:", row);
    }
  };

  return (
    <div className="flex flex-col gap-4">
      <div className="flex justify-end">
        <Button onClick={() => setDrawerState({ open: true, mode: "add" })}>
          <PlusIcon />
          Add Contacts
        </Button>
      </div>

      <DataTable
        title="Manage LCMS Contacts"
        selectedItemName="Contact"
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        columns={createContactsColumns(handleRowAction) as any}
        data={contactsDummyData as unknown as Record<string, unknown>[]}
        showActions={false}
        showCheckbox={false}
        emptyMessage="No data available in table"
        onRowAction={() => null}
        totalItems={contactsDummyData.length}
        onPageChange={() => {}}
        onItemsPerPageChange={() => {}}
        onSearch={() => {}}
      />

      <AddEditContactDrawer
        isOpen={drawerState.open}
        onClose={() => setDrawerState({ open: false, mode: "add" })}
        mode={drawerState.mode}
        defaultValues={drawerState.row}
      />
    </div>
  );
}
