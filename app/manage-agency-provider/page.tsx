"use client";

import AddEditAgencyProviderDrawer from "@/components/manage-agency-provider/addEditAgencyProviderDrawer/AddEditAgencyProviderDrawer";
import type { AgencyProvider } from "@/components/manage-agency-provider/manageAgencyProviderUtils";
import ManageAgencyProviderDT from "@/components/manage-agency-provider/ManageAgencyProviderDT";
import PageHeader from "@/components/common/PageHeader";
import { Button } from "@/components/ui/button";
import { PlusIcon } from "lucide-react";
import { useState } from "react";

function ManageAgencyProviderPage() {
  const [isOpen, setIsOpen] = useState(false);
  const [mode, setMode] = useState<"add" | "edit">("add");
  const [selectedRow, setSelectedRow] = useState<AgencyProvider | null>(null);

  const handleAdd = () => {
    setSelectedRow(null);
    setMode("add");
    setIsOpen(true);
  };

  const handleEdit = (row: AgencyProvider) => {
    setSelectedRow(row);
    setMode("edit");
    setIsOpen(true);
  };

  return (
    <div>
      <PageHeader
        pageTitle="Manage Agency/Provider"
        actions={[
          <Button
            variant="default"
            key="add-agency-provider"
            onClick={handleAdd}
          >
            <PlusIcon />
            Add Agency/Provider
          </Button>,
        ]}
      />

      <ManageAgencyProviderDT onEdit={handleEdit} />

      <AddEditAgencyProviderDrawer
        isOpen={isOpen}
        onClose={() => setIsOpen(false)}
        mode={mode}
        defaultValues={
          selectedRow
            ? {
                agencyName: selectedRow.agencyName,
                email: selectedRow.email,
                phone: selectedRow.phone,
                isMatProvider: selectedRow.isMat === "Yes",
              }
            : undefined
        }
      />
    </div>
  );
}

export default ManageAgencyProviderPage;
