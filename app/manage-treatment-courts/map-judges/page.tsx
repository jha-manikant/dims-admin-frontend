"use client";

import NoAccessCard from "@/components/auth/NoAccessCard";
import PageHeader from "@/components/common/PageHeader";
import {
  TransferList,
  type TransferListItem,
} from "@/components/common/TransferList";
import { Button } from "@/components/ui/button";
import { useHasPermission } from "@/contexts/AuthContext";
import { PERMISSIONS } from "@/lib/auth/permissions";
import { ArrowLeft } from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";

const dummyJudges: TransferListItem[] = [
  { id: "1", label: "Clara Ramirez" },
  { id: "2", label: "Rohit Mashalkar" },
  { id: "3", label: "Duggan Lacey" },
  { id: "4", label: "Marti Vining" },
  { id: "5", label: "Aakanksha Suryawanshi" },
  { id: "6", label: "Jason Lidyard" },
];

const initialSelected: TransferListItem[] = [
  { id: "5", label: "Aakanksha Suryawanshi" },
  { id: "6", label: "Jason Lidyard" },
];

function MapJudgesPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const courtName = searchParams.get("court") ?? "";
  const canMapJudges = useHasPermission(PERMISSIONS.TreatmentCourtsMapJudges);
  const [selectedJudges, setSelectedJudges] =
    useState<TransferListItem[]>(initialSelected);

  const handleSave = () => {
    // TODO: API call to save judge mappings
    console.log("Saving judges for court:", courtName, selectedJudges);
  };

  if (!canMapJudges) return <NoAccessCard />;

  return (
    <div>
      <PageHeader
        pageTitle="Map Court with Judges"
        actions={[
          <Button
            key="go-back"
            variant="outline"
            onClick={() => router.push("/manage-treatment-courts")}
            className="gap-2"
          >
            <ArrowLeft size={16} />
            Go Back
          </Button>,
        ]}
        containerClassName="flex-row-reverse justify-end gap-4"
      />

      <div className="bg-white rounded-lg border border-gray-200 p-6">
        {/* Court Name Banner */}
        <div className="mb-6 flex items-center gap-0 rounded-md overflow-hidden">
          <div className="bg-primary text-white px-4 py-2 text-sm font-semibold whitespace-nowrap">
            Court Name
          </div>
          <div className="bg-primary/10 text-primary px-4 py-2 text-sm font-medium flex-1">
            {courtName}
          </div>
        </div>

        {/* Transfer List */}
        <TransferList
          availableItems={dummyJudges}
          selectedItems={selectedJudges}
          onSelectionChange={setSelectedJudges}
          availableTitle="Judges"
          selectedTitle="Selected"
        />

        {/* Save Button */}
        <div className="mt-6">
          <Button variant="default" onClick={handleSave}>
            Save
          </Button>
        </div>
      </div>
    </div>
  );
}

export default MapJudgesPage;
