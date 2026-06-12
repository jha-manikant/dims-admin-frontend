"use client";

import NoAccessCard from "@/components/auth/NoAccessCard";
import PageHeader from "@/components/common/PageHeader";
import { useHasPermission } from "@/contexts/AuthContext";
import { PERMISSIONS } from "@/lib/auth/permissions";

function ReplicateTreatmentCourtUsersPage() {
  const canView = useHasPermission(PERMISSIONS.TreatmentCourtUsersView);

  if (!canView) return <NoAccessCard />;

  return (
    <div>
      <PageHeader pageTitle="Replicate Treatment Court Users" />
    </div>
  );
}

export default ReplicateTreatmentCourtUsersPage;
