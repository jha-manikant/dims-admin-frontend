"use client";

import NoAccessCard from "@/components/auth/NoAccessCard";
import PageHeader from "@/components/common/PageHeader";
import AddEditAgencyProviderDrawer from "@/components/manage-agency-provider/addEditAgencyProviderDrawer/AddEditAgencyProviderDrawer";
import ManageAgencyProviderDT from "@/components/manage-agency-provider/ManageAgencyProviderDT";
import type { AgencyProvider } from "@/components/manage-agency-provider/manageAgencyProviderUtils";
import { Button } from "@/components/ui/button";
import { useHasPermission } from "@/contexts/AuthContext";
import { PERMISSIONS } from "@/lib/auth/permissions";
import { PlusIcon } from "lucide-react";
import { useState } from "react";

function ManageAgencyProviderPage() {
  const canView = useHasPermission(PERMISSIONS.AgencyProvidersView);
  const canCreate = useHasPermission(PERMISSIONS.AgencyProvidersCreate);
  const canEdit = useHasPermission(PERMISSIONS.AgencyProvidersEdit);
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

  if (!canView) return <NoAccessCard />;

  return (
    <div>
      <PageHeader
        pageTitle="Manage Agency/Provider"
        actions={
          canCreate
            ? [
                <Button
                  variant="default"
                  key="add-agency-provider"
                  onClick={handleAdd}
                >
                  <PlusIcon />
                  Add Agency/Provider
                </Button>,
              ]
            : undefined
        }
      />

      <ManageAgencyProviderDT onEdit={handleEdit} canEdit={canEdit} />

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
