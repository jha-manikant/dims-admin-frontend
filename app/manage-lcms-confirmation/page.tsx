"use client";
import NoAccessCard from "@/components/auth/NoAccessCard";
import PageHeader from "@/components/common/PageHeader";
import ManageLCMSConfirmationDT from "@/components/manage-lcms-confirmation/ManageLCMSConfirmationDT";
import AddEditLCMSLabDrawer from "@/components/manage-lcms-confirmation/addEditLCMSLabDrawer/AddEditLCMSLabDrawer";
import { Button } from "@/components/ui/button";
import { useHasPermission } from "@/contexts/AuthContext";
import { PERMISSIONS } from "@/lib/auth/permissions";
import { PlusIcon } from "lucide-react";
import { useState } from "react";

function ManageLCMSConfirmationPage() {
  const [drawerOpen, setDrawerOpen] = useState(false);

  const canView = useHasPermission(PERMISSIONS.LcmsLabsView);
  const canCreate = useHasPermission(PERMISSIONS.LcmsLabsCreate);
  const canEdit = useHasPermission(PERMISSIONS.LcmsLabsEdit);

  if (!canView) return <NoAccessCard />;

  return (
    <div>
      <PageHeader
        pageTitle="Manage LCMS Confirmation"
        actions={
          canCreate
            ? [
                <Button
                  variant="default"
                  key="add-lcms-lab"
                  onClick={() => setDrawerOpen(true)}
                >
                  <PlusIcon />
                  Add Lab
                </Button>,
              ]
            : undefined
        }
      />
      <ManageLCMSConfirmationDT canEdit={canEdit} />
      <AddEditLCMSLabDrawer
        isOpen={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        mode="add"
      />
    </div>
  );
}

export default ManageLCMSConfirmationPage;
