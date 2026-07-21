"use client";

import NoAccessCard from "@/components/auth/NoAccessCard";
import PageHeader from "@/components/common/PageHeader";
import { useToast } from "@/components/common/toast/useToast";
import DataTransferTemplateDT from "@/components/data-transfer-template/DataTransferTemplateDT";
import {
  useDataTransferTemplatesList,
  useDeleteDataTransferTemplate,
} from "@/components/data-transfer-template/hooks/useDataTransferTemplatesApi";
import { Button } from "@/components/ui/button";
import { useHasPermission } from "@/contexts/AuthContext";
import { PERMISSIONS } from "@/lib/auth/permissions";
import { PlusIcon } from "lucide-react";
import { useRouter } from "next/navigation";

/**
 * Template List. The 4-step wizard lives on its own routes
 * (`/data-transfer-template/new` and `/data-transfer-template/[id]/edit`), so
 * this page is purely the listing.
 */
function DataTransferTemplatePage() {
  const router = useRouter();
  const canView = useHasPermission(PERMISSIONS.DataTransferTemplatesView);
  const canManage = useHasPermission(PERMISSIONS.DataTransferTemplatesManage);
  const { toastSuccess, toastError } = useToast();

  const listQuery = useDataTransferTemplatesList(canView);
  const deleteMutation = useDeleteDataTransferTemplate();

  const handleDelete = (id: string) =>
    deleteMutation.mutate(id, {
      onSuccess: () => toastSuccess("Template deleted"),
      onError: (error) => toastError(error, "Failed to delete template"),
    });

  if (!canView) {
    return (
      <NoAccessCard message="You don't have permission to view data transfer templates." />
    );
  }

  return (
    <div>
      <PageHeader
        pageTitle="Data Transfer Template"
        actions={
          canManage
            ? [
                <Button
                  key="new-template"
                  onClick={() => router.push("/data-transfer-template/new")}
                >
                  <PlusIcon />
                  New Template
                </Button>,
              ]
            : []
        }
      />

      <DataTransferTemplateDT
        data={listQuery.data?.items ?? []}
        isLoading={listQuery.isLoading}
        isError={listQuery.isError}
        onRetry={() => listQuery.refetch()}
        onEdit={(row) => router.push(`/data-transfer-template/${row.id}/edit`)}
        onCopy={(row) =>
          router.push(`/data-transfer-template/new?copyFrom=${row.id}`)
        }
        onDelete={handleDelete}
        canManage={canManage}
      />
    </div>
  );
}

export default DataTransferTemplatePage;
