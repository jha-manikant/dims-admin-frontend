"use client";
import NoAccessCard from "@/components/auth/NoAccessCard";
import PageHeader from "@/components/common/PageHeader";
import AddEditCourtDrawer from "@/components/manage-treatment-courts/addEditCourtDrawer/AddEditCourtDrawer";
import type { TreatmentCourt } from "@/components/manage-treatment-courts/addEditCourtDrawer/courtFormTypes";
import TreatmentCourtsDT from "@/components/manage-treatment-courts/TreatmentCourtsDT";
import { Button } from "@/components/ui/button";
import { useHasPermission } from "@/contexts/AuthContext";
import { PERMISSIONS } from "@/lib/auth/permissions";
import { PlusIcon } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";

function ManageTreatmentCourtsPage() {
  const router = useRouter();
  const canView = useHasPermission(PERMISSIONS.TreatmentCourtsView);
  const canCreate = useHasPermission(PERMISSIONS.TreatmentCourtsCreate);
  const canEdit = useHasPermission(PERMISSIONS.TreatmentCourtsEdit);
  const canMapJudge = useHasPermission(PERMISSIONS.TreatmentCourtsMapJudges);
  const [isOpen, setIsOpen] = useState(false);
  const [mode, setMode] = useState<"add" | "edit">("add");
  const [selectedCourt, setSelectedCourt] = useState<TreatmentCourt | null>(
    null
  );

  const handleAdd = () => {
    setSelectedCourt(null);
    setMode("add");
    setIsOpen(true);
  };

  const handleEdit = (court: TreatmentCourt) => {
    setSelectedCourt(court);
    setMode("edit");
    setIsOpen(true);
  };

  const handleMapJudge = (court: TreatmentCourt) => {
    router.push(
      `/manage-treatment-courts/map-judges?court=${encodeURIComponent(
        court.courtName
      )}`
    );
  };

  if (!canView) return <NoAccessCard />;

  return (
    <div>
      <PageHeader
        pageTitle="Manage Treatment Courts"
        actions={
          canCreate
            ? [
                <Button variant="default" key="add-court" onClick={handleAdd}>
                  <PlusIcon />
                  Add Court
                </Button>,
              ]
            : undefined
        }
      />
      <TreatmentCourtsDT
        onEdit={handleEdit}
        onMapJudge={handleMapJudge}
        canEdit={canEdit}
        canMapJudge={canMapJudge}
      />

      <AddEditCourtDrawer
        isOpen={isOpen}
        onClose={() => setIsOpen(false)}
        mode={mode}
        defaultValues={selectedCourt ?? undefined}
      />
    </div>
  );
}

export default ManageTreatmentCourtsPage;
