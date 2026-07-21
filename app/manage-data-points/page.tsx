"use client";

import NoAccessCard from "@/components/auth/NoAccessCard";
import PageHeader from "@/components/common/PageHeader";
import { useToast } from "@/components/common/toast/useToast";
import ManageDataPointsDT from "@/components/manage-data-points/ManageDataPointsDT";
import { Button } from "@/components/ui/button";
import { useHasPermission } from "@/contexts/AuthContext";
import { PERMISSIONS } from "@/lib/auth/permissions";
import {
  useDataPointMappingsList,
  useDeleteDataPointMapping,
} from "@/lib/dims/useDataPointMappingsApi";
import { PlusIcon } from "lucide-react";
import { useRouter } from "next/navigation";

/**
 * Mapping List. The add/edit/view form lives on its own routes
 * (`/manage-data-points/new`, `/[id]/edit`, `/[id]`), so this page is purely
 * the listing.
 */
function MapDataPointsPage() {
  const router = useRouter();
  const canView = useHasPermission(PERMISSIONS.DataPointMappingsView);
  const canManage = useHasPermission(PERMISSIONS.DataPointMappingsManage);
  const { toastSuccess, toastError } = useToast();

  const listQuery = useDataPointMappingsList(canView);
  const deleteMutation = useDeleteDataPointMapping();

  const handleDelete = (id: string) =>
    deleteMutation.mutate(id, {
      onSuccess: () => toastSuccess("Mapping deleted"),
      onError: (error) => toastError(error, "Failed to delete mapping"),
    });

  if (!canView) {
    return (
      <NoAccessCard message="You don't have permission to view data-point mappings." />
    );
  }

  return (
    <div>
      <PageHeader
        pageTitle="Map Data Points"
        actions={
          canManage
            ? [
                <Button
                  key="add-mapping"
                  onClick={() => router.push("/manage-data-points/new")}
                >
                  <PlusIcon />
                  Add a Mapping
                </Button>,
              ]
            : []
        }
      />

      <ManageDataPointsDT
        mappings={listQuery.data?.items ?? []}
        isLoading={listQuery.isLoading}
        isError={listQuery.isError}
        onRetry={() => listQuery.refetch()}
        onView={(row) => router.push(`/manage-data-points/${row.id}`)}
        onEdit={(row) => router.push(`/manage-data-points/${row.id}/edit`)}
        onDelete={handleDelete}
        canManage={canManage}
      />
    </div>
  );
}

export default MapDataPointsPage;
