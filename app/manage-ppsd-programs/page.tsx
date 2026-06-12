"use client";

import NoAccessCard from "@/components/auth/NoAccessCard";
import PageHeader from "@/components/common/PageHeader";
import AddEditProgramDrawer from "@/components/manage-pretrial-probation-supervision-programs/addEditProgramDrawer/AddEditProgramDrawer";
import type { PretrialProgram } from "@/components/manage-pretrial-probation-supervision-programs/managePretrialProgramsUtils";
import PretrialProgramsDT from "@/components/manage-pretrial-probation-supervision-programs/PretrialProgramsDT";
import { Button } from "@/components/ui/button";
import { useHasPermission } from "@/contexts/AuthContext";
import { PERMISSIONS } from "@/lib/auth/permissions";
import { PlusIcon } from "lucide-react";
import { useState } from "react";

function ManagePretrialProbabtionSupervisionProgramsPage() {
  const canView = useHasPermission(PERMISSIONS.PpsdProgramsView);
  const canCreate = useHasPermission(PERMISSIONS.PpsdProgramsCreate);
  const canEdit = useHasPermission(PERMISSIONS.PpsdProgramsEdit);

  const [isOpen, setIsOpen] = useState(false);
  const [mode, setMode] = useState<"add" | "edit">("add");
  const [selectedProgram, setSelectedProgram] =
    useState<PretrialProgram | null>(null);

  const handleAdd = () => {
    setSelectedProgram(null);
    setMode("add");
    setIsOpen(true);
  };

  const handleEdit = (program: PretrialProgram) => {
    setSelectedProgram(program);
    setMode("edit");
    setIsOpen(true);
  };

  if (!canView) return <NoAccessCard />;

  return (
    <div>
      <PageHeader
        pageTitle="Manage Pretrial/Probation/Supervision Programs"
        actions={
          canCreate
            ? [
                <Button variant="default" key="add-program" onClick={handleAdd}>
                  <PlusIcon />
                  Add Program
                </Button>,
              ]
            : undefined
        }
      />

      <PretrialProgramsDT onEdit={handleEdit} canEdit={canEdit} />

      <AddEditProgramDrawer
        isOpen={isOpen}
        onClose={() => setIsOpen(false)}
        mode={mode}
        defaultValues={selectedProgram ?? undefined}
      />
    </div>
  );
}

export default ManagePretrialProbabtionSupervisionProgramsPage;
