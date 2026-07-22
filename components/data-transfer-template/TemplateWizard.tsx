"use client";

import NoAccessCard from "@/components/auth/NoAccessCard";
import { ConfirmDialog } from "@/components/common/ConfirmDialog";
import PageHeader from "@/components/common/PageHeader";
import { Stepper } from "@/components/common/Stepper";
import { useToast } from "@/components/common/toast/useToast";
import { TEMPLATE_WIZARD_STEPS } from "@/components/data-transfer-template/dataTransferTemplateUtils";
import {
  useCreateDataTransferTemplate,
  useDataTransferTemplate,
  useUpdateDataTransferTemplate,
} from "@/components/data-transfer-template/hooks/useDataTransferTemplatesApi";
import { useTemplateWizard } from "@/components/data-transfer-template/hooks/useTemplateWizard";
import MapDataPointsStep from "@/components/data-transfer-template/steps/MapDataPointsStep";
import TemplateDetailsStep from "@/components/data-transfer-template/steps/TemplateDetailsStep";
import UploadDataFilesStep from "@/components/data-transfer-template/steps/UploadDataFilesStep";
import UploadMappingFileStep from "@/components/data-transfer-template/steps/UploadMappingFileStep";
import { getPayloadLimitError } from "@/components/data-transfer-template/templatePayload";
import { Button } from "@/components/ui/button";
import { useHasPermission } from "@/contexts/AuthContext";
import {
  getUnmappedDataPoints,
  isDuplicateNameError,
  isEntityValidationError,
  type TemplateStatus,
} from "@/lib/api/dataTransferTemplates";
import { PERMISSIONS } from "@/lib/auth/permissions";
import { useDataPointMapping } from "@/lib/dims/useDataPointMappingsApi";
import { ArrowLeft } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";

const LIST_ROUTE = "/data-transfer-template";

interface TemplateWizardProps {
  mode: "new" | "edit";
  /** The template being edited (mode="edit"). */
  templateId?: string;
  /** The template to clone into a new, unsaved one (mode="new"). */
  copyFromId?: string;
}

/**
 * The 4-step Create/Edit Template wizard, shared by the `/new` and `/[id]/edit`
 * routes. Which template (if any) to load comes from the URL, so hydration is a
 * declarative query rather than an imperative click handler.
 */
export default function TemplateWizard({
  mode,
  templateId,
  copyFromId,
}: TemplateWizardProps) {
  const router = useRouter();
  const canManage = useHasPermission(PERMISSIONS.DataTransferTemplatesManage);
  const { toast, toastSuccess, toastError } = useToast();

  const wizard = useTemplateWizard();
  const {
    currentStep,
    isDirty,
    isLoadingMappings,
    templateDetails,
    uploadedFiles,
    addUploadedFiles,
    removeUploadedFile,
    mappings,
    setMappings,
    seedMappings,
    selectedMappingId,
    setSelectedMappingId,
    mappingFiles,
    setMappingFiles,
    valueMappingRows,
    setValueMappingRows,
    buildBody,
    loadTemplate,
    adoptSavedTemplate,
    markSaved,
    goToStep,
    goNext,
    goBack,
    handleStep1Next,
  } = wizard;

  const createMutation = useCreateDataTransferTemplate();
  const updateMutation = useUpdateDataTransferTemplate();
  const isSaving = createMutation.isPending || updateMutation.isPending;

  const [showLeaveConfirm, setShowLeaveConfirm] = useState(false);

  // ─── Hydration (edit + copy) ───────────────────────────────────────────────
  // The id comes from the route, so both flows share one declarative load.
  const sourceId = mode === "edit" ? templateId : copyFromId;
  const asCopy = mode === "new";
  const detailQuery = useDataTransferTemplate(sourceId, !!sourceId);
  const detail = detailQuery.data;
  // The referenced mapping lets Step-3 rows be re-keyed onto its *current*
  // data-point ids (they change whenever the mapping is edited).
  const mappingQuery = useDataPointMapping(
    detail?.dataPointMappingId ?? undefined,
    !!detail?.dataPointMappingId
  );
  const needsMapping = !!detail?.dataPointMappingId;
  const mappingReady = !needsMapping || !mappingQuery.isLoading;

  // Hydrate once per source id. `loadTemplate` is a callback from the wizard
  // hook (not a raw setState), which is what keeps this effect clean under the
  // react-hooks `set-state-in-effect` rule.
  const hydratedFor = useRef<string | null>(null);
  useEffect(() => {
    if (!sourceId || !detail || !mappingReady) return;
    if (hydratedFor.current === sourceId) return;
    hydratedFor.current = sourceId;
    loadTemplate(detail, mappingQuery.data, asCopy);
  }, [sourceId, detail, mappingReady, mappingQuery.data, asCopy, loadTemplate]);

  // Stay in the loading state until the hydration effect has actually APPLIED
  // (not merely until the data arrived). Step 1 owns its own react-hook-form
  // instance, and `useForm({ defaultValues })` only reads those defaults on
  // first mount — so mounting it during the render between "data arrived" and
  // "effect ran" would permanently bake in empty fields. `templateDetails` is
  // always set by `loadTemplate`, so it doubles as the "hydrated" signal
  // without an extra effect-set state flag.
  const isHydrating =
    !!sourceId && (detailQuery.isLoading || !mappingReady || !templateDetails);

  // Warn on refresh/tab-close while there are unsaved edits (the in-app dialog
  // can't intercept those).
  useEffect(() => {
    if (!isDirty) return;
    const onBeforeUnload = (event: BeforeUnloadEvent) => event.preventDefault();
    window.addEventListener("beforeunload", onBeforeUnload);
    return () => window.removeEventListener("beforeunload", onBeforeUnload);
  }, [isDirty]);

  // ─── Save ──────────────────────────────────────────────────────────────────

  const handleSave = (status: TemplateStatus) => {
    // The payload's Step-3 rows are derived from the docket's active mapping.
    // Saving before it resolves would send an empty set and — since PUT fully
    // replaces the template — silently wipe previously saved mappings.
    if (isLoadingMappings) {
      toast({
        variant: "default",
        title: "Still loading",
        description: "Data points are loading — try again in a moment.",
      });
      return;
    }

    const body = buildBody(status);
    if (!body) {
      toast({
        variant: "destructive",
        title: "Template details missing",
        description: "Complete Step 1 before saving.",
      });
      goToStep(1);
      return;
    }

    // Entity is mandatory server-side. Step 1's required rule normally prevents
    // this (the stepper isn't clickable, so Steps 2-4 are only reachable through
    // it), but a template saved before Entity existed hydrates with none — catch
    // it here rather than round-tripping to a guaranteed 400.
    if (!body.entityId.trim()) {
      toast({
        variant: "destructive",
        title: "Entity is required",
        description: "Select an entity in Step 1 before saving.",
      });
      goToStep(1);
      return;
    }

    const limitError = getPayloadLimitError(body);
    if (limitError) {
      toast({
        variant: "destructive",
        title: "Template is too large",
        description: limitError,
      });
      return;
    }

    const onError = (error: unknown) => {
      if (isDuplicateNameError(error)) {
        toast({
          variant: "destructive",
          title: "Name already in use",
          description: `A template named "${body.templateName}" already exists for this docket. Rename it in Step 1.`,
        });
        return;
      }
      // The server blamed the entity — its raw Zod text ("String must contain at
      // least 1 character(s)") means nothing to a user, so say it plainly.
      if (isEntityValidationError(error)) {
        toast({
          variant: "destructive",
          title: "Entity is required",
          description: "Select an entity in Step 1 before saving.",
        });
        goToStep(1);
        return;
      }
      // Saving as final with unmapped mandatory data points — name them and
      // send the user back to Step 3.
      const unmapped = getUnmappedDataPoints(error);
      if (unmapped.length > 0) {
        toast({
          variant: "destructive",
          title: "Mandatory data points not mapped",
          description: `Map a file and column for: ${unmapped
            .map((dp) => dp.legibleName)
            .filter(Boolean)
            .join(", ")}.`,
        });
        goToStep(3);
        return;
      }
      toastError(
        error,
        status === "draft" ? "Failed to save draft" : "Failed to save template"
      );
    };

    // A final save returns to the list; a draft keeps the user where they are.
    // For a draft on a brand-new template we adopt the server id so the next
    // save updates that same draft instead of creating another one.
    const onSuccess = (saved: { id: string }) => {
      if (status === "final") {
        toastSuccess("Template saved", body.templateName);
        markSaved();
        router.push(LIST_ROUTE);
        return;
      }
      toastSuccess("Draft saved", body.templateName);
      adoptSavedTemplate(saved.id);
    };

    if (wizard.templateId) {
      updateMutation.mutate(
        { id: wizard.templateId, body },
        { onSuccess, onError }
      );
    } else {
      createMutation.mutate(body, { onSuccess, onError });
    }
  };

  // ─── Leaving ───────────────────────────────────────────────────────────────

  const leave = () => router.push(LIST_ROUTE);
  const handleBackToList = () => {
    if (isDirty) setShowLeaveConfirm(true);
    else leave();
  };

  if (!canManage) {
    return (
      <NoAccessCard
        message={`You don't have permission to ${
          mode === "edit" ? "edit" : "create"
        } data transfer templates.`}
      />
    );
  }

  const title =
    mode === "edit"
      ? templateDetails?.templateName
        ? `Edit: ${templateDetails.templateName}`
        : "Edit Template"
      : "Create Template";

  const backButton = (
    <Button key="back" variant="outline" onClick={handleBackToList}>
      <ArrowLeft />
      Back to list
    </Button>
  );

  // The template being edited/copied couldn't be loaded.
  if (sourceId && detailQuery.isError) {
    return (
      <div>
        <PageHeader pageTitle={title} actions={[backButton]} />
        <div className="rounded-lg border border-red-100 bg-red-50 px-4 py-6 text-sm text-red-700">
          <p className="font-medium">Couldn’t load this template.</p>
          <p className="mt-0.5 text-xs text-red-600">
            It may have been deleted, or something went wrong. Please try again.
          </p>
          <Button
            variant="outline"
            className="mt-3"
            onClick={() => detailQuery.refetch()}
          >
            Retry
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div>
      <PageHeader pageTitle={title} actions={[backButton]} />

      {isHydrating ? (
        <div className="flex h-64 items-center justify-center">
          <div className="h-8 w-8 animate-spin rounded-full border-2 border-dims-primary border-t-transparent" />
        </div>
      ) : (
        <>
          <div className="mb-8 px-2">
            <Stepper steps={TEMPLATE_WIZARD_STEPS} currentStep={currentStep} />
          </div>

          <div className="mb-8">
            {currentStep === 1 && (
              <TemplateDetailsStep
                onNext={handleStep1Next}
                defaultValues={templateDetails}
                // Saved before Entity existed — the API returns null and the
                // client maps it to "". Explain the blank required field.
                showMissingEntityNotice={
                  mode === "edit" && !!templateDetails && !templateDetails.entityId
                }
              />
            )}
            {currentStep === 2 && (
              <UploadDataFilesStep
                uploadedFiles={uploadedFiles}
                onAddFiles={addUploadedFiles}
                onRemoveFile={removeUploadedFile}
                onBack={goBack}
                onNext={goNext}
                onSaveDraft={() => handleSave("draft")}
                isSaving={isSaving}
              />
            )}
            {currentStep === 3 && (
              <MapDataPointsStep
                docketType={templateDetails?.docketType}
                uploadedFiles={uploadedFiles}
                mappings={mappings}
                onMappingsChange={setMappings}
                onSeedMappings={seedMappings}
                selectedMappingId={selectedMappingId}
                onSelectedMappingChange={setSelectedMappingId}
                onBack={goBack}
                onNext={goNext}
                onSaveDraft={() => handleSave("draft")}
                isSaving={isSaving}
              />
            )}
            {currentStep === 4 && (
              <UploadMappingFileStep
                docketType={templateDetails?.docketType}
                mappingFiles={mappingFiles}
                setMappingFiles={setMappingFiles}
                rows={valueMappingRows}
                setRows={setValueMappingRows}
                onBack={goBack}
                onSave={handleSave}
                isSaving={isSaving}
              />
            )}
          </div>
        </>
      )}

      <ConfirmDialog
        isOpen={showLeaveConfirm}
        onClose={() => setShowLeaveConfirm(false)}
        onConfirm={leave}
        title="Discard unsaved changes?"
        description="This template has changes that haven't been saved. Leaving now will discard them."
        confirmLabel="Discard"
        variant="destructive"
      />
    </div>
  );
}
