"use client";

import NoAccessCard from "@/components/auth/NoAccessCard";
import PageHeader from "@/components/common/PageHeader";
import { useToast } from "@/components/common/toast/useToast";
import AddEditMappingDrawer, {
  MappingDrawerMode,
} from "@/components/manage-data-points/addEditMappingDrawer/AddEditMappingDrawer";
import ManageDataPointsDT from "@/components/manage-data-points/ManageDataPointsDT";
import { Button } from "@/components/ui/button";
import { useHasPermission } from "@/contexts/AuthContext";
import { PERMISSIONS } from "@/lib/auth/permissions";
import { DataPointMappingSummary } from "@/lib/dims/mappings";
import {
  useDataPointMappingsList,
  useDeleteDataPointMapping,
} from "@/lib/dims/useDataPointMappingsApi";
import { PlusIcon } from "lucide-react";
import { useState } from "react";

function MapDataPointsPage() {
  const canView = useHasPermission(PERMISSIONS.DataPointMappingsView);
  const canManage = useHasPermission(PERMISSIONS.DataPointMappingsManage);
  const { toastSuccess, toastError } = useToast();

  const listQuery = useDataPointMappingsList(canView);
  const deleteMutation = useDeleteDataPointMapping();

  const [isOpen, setIsOpen] = useState(false);
  const [mode, setMode] = useState<MappingDrawerMode>("add");
  const [mappingId, setMappingId] = useState<string | undefined>();

  const handleAdd = () => {
    setMappingId(undefined);
    setMode("add");
    setIsOpen(true);
  };

  const handleEdit = (row: DataPointMappingSummary) => {
    setMappingId(row.id);
    setMode("edit");
    setIsOpen(true);
  };

  const handleView = (row: DataPointMappingSummary) => {
    setMappingId(row.id);
    setMode("view");
    setIsOpen(true);
  };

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
                <Button key="add-mapping" onClick={handleAdd}>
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
        onView={handleView}
        onEdit={handleEdit}
        onDelete={handleDelete}
        canManage={canManage}
      />

      <AddEditMappingDrawer
        isOpen={isOpen}
        onClose={() => setIsOpen(false)}
        mode={mode}
        mappingId={mappingId}
      />
    </div>
  );
}

export default MapDataPointsPage;
