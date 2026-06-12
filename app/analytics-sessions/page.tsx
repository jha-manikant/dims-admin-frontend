"use client";
import NoAccessCard from "@/components/auth/NoAccessCard";
import PageHeader from "@/components/common/PageHeader";
import { useHasPermission } from "@/contexts/AuthContext";
import { PERMISSIONS } from "@/lib/auth/permissions";

function AnalyticsSessionsPage() {
  const canView = useHasPermission(PERMISSIONS.AnalyticsSessionsView);

  if (!canView) return <NoAccessCard />;

  return (
    <div>
      <PageHeader pageTitle="Analytics Sessions" />
    </div>
  );
}

export default AnalyticsSessionsPage;
