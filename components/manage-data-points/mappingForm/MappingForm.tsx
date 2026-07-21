"use client";

import NoAccessCard from "@/components/auth/NoAccessCard";
import { ConfirmDialog } from "@/components/common/ConfirmDialog";
import PageHeader from "@/components/common/PageHeader";
import { Stepper } from "@/components/common/Stepper";
import { useToast } from "@/components/common/toast/useToast";
import { MAPPING_WIZARD_STEPS } from "@/components/manage-data-points/manageDataPointsUtils";
import { Button } from "@/components/ui/button";
import { useHasPermission } from "@/contexts/AuthContext";
import { PERMISSIONS } from "@/lib/auth/permissions";
import {
  emptyMappingForm,
  MappingFormValues,
  toFormValues,
  toMappingBody,
  validateMappingArrays,
} from "@/lib/dims/mappings";
import {
  useCreateDataPointMapping,
  useDataPointMapping,
  useUpdateDataPointMapping,
} from "@/lib/dims/useDataPointMappingsApi";
import { ArrowLeft } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { FormProvider, useForm } from "react-hook-form";
import MappingDetailsStep from "./MappingDetailsStep";
import MappingPagesStep from "./MappingPagesStep";

const FORM_ID = "mapping-form";
const LAST_STEP = MAPPING_WIZARD_STEPS.length;
const LIST_ROUTE = "/manage-data-points";

export type MappingFormMode = "add" | "edit" | "view";

interface MappingFormProps {
  mode: MappingFormMode;
  /** The mapping to edit/view; omitted in "add" mode. Its detail is fetched. */
  mappingId?: string;
}

/**
 * The Add / Edit / View Mapping form, shared by the `/new`, `/[id]/edit` and
 * `/[id]` routes. A single react-hook-form instance spans both steps (the nested
 * field arrays for pages → data points must share one control); the stepper +
 * footer drive navigation. View mode renders both steps stacked and read-only.
 *
 * Edit/View fetch the full nested mapping on mount (the list only carries
 * summaries); the form resets once that detail resolves. Submitting runs the
 * create/update mutation — the server owns ids / createdBy / timestamps.
 */
export default function MappingForm({ mode, mappingId }: MappingFormProps) {
  const router = useRouter();
  const canView = useHasPermission(PERMISSIONS.DataPointMappingsView);
  const canManage = useHasPermission(PERMISSIONS.DataPointMappingsManage);
  const { toast, toastSuccess, toastError } = useToast();

  const isView = mode === "view";
  const isEditOrView = mode !== "add";

  // Fetch the full nested detail for edit/view (list rows are summaries only).
  const detailQuery = useDataPointMapping(mappingId, isEditOrView);
  const detail = detailQuery.data;

  // `defaultValues` is only read on first mount, so a detail that arrives later
  // must come in through `values` — RHF's built-in channel for async-loaded
  // data. (Doing it with a `reset()` effect is what broke the Docket field:
  // FormInput receives RHF's `ref` via `{...field}` so `reset` writes to the DOM
  // node directly, while FormSelect is value-only and needs the Controller to
  // re-render — so the name repopulated but the docket silently didn't.)
  const initialValues = useMemo(() => emptyMappingForm(), []);
  const loadedValues = useMemo(
    () => (isEditOrView && detail ? toFormValues(detail) : undefined),
    [isEditOrView, detail]
  );

  const methods = useForm<MappingFormValues>({
    defaultValues: initialValues,
    values: loadedValues,
    // Don't clobber edits in progress if the query refetches underneath us.
    resetOptions: { keepDirtyValues: true },
    // Step-1 errors are produced by `trigger` in handleNext, which does not set
    // `isSubmitted`. Without onChange mode RHF won't re-validate on edit, so the
    // "required" errors would linger even after the fields are filled.
    mode: "onChange",
  });
  const {
    handleSubmit,
    trigger,
    formState: { isDirty },
  } = methods;
  const [currentStep, setCurrentStep] = useState(1);
  const [showLeaveConfirm, setShowLeaveConfirm] = useState(false);

  const isDetailError = isEditOrView && !!mappingId && detailQuery.isError;
  // Keep the form unmounted until the detail is actually in hand, so the fields
  // never mount against empty defaults.
  const isLoadingDetail =
    isEditOrView && !!mappingId && !detail && !detailQuery.isError;

  const createMutation = useCreateDataPointMapping();
  const updateMutation = useUpdateDataPointMapping();
  const isSaving = createMutation.isPending || updateMutation.isPending;

  // Warn on refresh/tab-close while there are unsaved edits (the in-app dialog
  // can't intercept those).
  useEffect(() => {
    if (!isDirty || isView) return;
    const onBeforeUnload = (event: BeforeUnloadEvent) => event.preventDefault();
    window.addEventListener("beforeunload", onBeforeUnload);
    return () => window.removeEventListener("beforeunload", onBeforeUnload);
  }, [isDirty, isView]);

  const leave = () => router.push(LIST_ROUTE);
  const handleBackToList = () => {
    if (isDirty && !isView) setShowLeaveConfirm(true);
    else leave();
  };

  const handleNext = async () => {
    // Step-1 required-ness is enforced here: its Controllers unmount on step 2,
    // so their rules don't participate in the final handleSubmit.
    const ok = await trigger(["mappingName", "docketType"]);
    if (ok) setCurrentStep(LAST_STEP);
  };

  const handleBack = () => setCurrentStep(1);

  const onSubmit = (values: MappingFormValues) => {
    // Guard against an Enter-key submit while still on step 1.
    if (currentStep !== LAST_STEP) {
      void handleNext();
      return;
    }
    const arrayError = validateMappingArrays(values);
    if (arrayError) {
      toast({
        variant: "destructive",
        title: "Incomplete mapping",
        description: arrayError,
      });
      return;
    }

    const body = toMappingBody(values);
    const onSuccess = () => {
      toastSuccess(
        mode === "add" ? "Mapping created" : "Mapping updated",
        values.mappingName
      );
      leave();
    };
    const onError = (error: unknown) =>
      toastError(
        error,
        mode === "add" ? "Failed to create mapping" : "Failed to update mapping"
      );

    if (mode === "add") {
      createMutation.mutate(body, { onSuccess, onError });
    } else if (mappingId) {
      updateMutation.mutate({ id: mappingId, body }, { onSuccess, onError });
    }
  };

  // View needs only read access; add/edit require manage.
  const permitted = isView ? canView : canManage;
  if (!permitted) {
    return (
      <NoAccessCard
        message={`You don't have permission to ${
          isView ? "view" : "manage"
        } data-point mappings.`}
      />
    );
  }

  const title =
    mode === "add"
      ? "Add a Mapping"
      : mode === "edit"
      ? "Edit Mapping"
      : "View Mapping";

  const isBusy = isSaving || isLoadingDetail;

  const backButton = (
    <Button key="back-to-list" variant="outline" onClick={handleBackToList}>
      <ArrowLeft />
      Back to list
    </Button>
  );

  // NOTE: the `key`s are load-bearing. Across a step change React reconciles the
  // footer by position; without distinct keys it would REUSE the same <button>
  // DOM node, mutating the step-1 "Next" (type="button") into the step-2 submit
  // button in place — so the very click that advances to step 2 then triggers
  // that node's submit activation behavior and saves prematurely. Distinct keys
  // force "Next" to unmount and a fresh submit button to mount instead.
  const footerActions =
    currentStep === 1 ? (
      <>
        <Button
          key="cancel"
          type="button"
          variant="outline"
          onClick={handleBackToList}
          disabled={isSaving}
        >
          Cancel
        </Button>
        <Button key="next" type="button" onClick={handleNext} disabled={isBusy}>
          Next
        </Button>
      </>
    ) : (
      <>
        <Button
          key="step-back"
          type="button"
          variant="outline"
          onClick={handleBack}
          disabled={isSaving}
        >
          Back
        </Button>
        <Button key="submit" type="submit" form={FORM_ID} disabled={isBusy}>
          {isSaving ? "Saving…" : mode === "add" ? "Save" : "Update"}
        </Button>
      </>
    );

  return (
    <div>
      <PageHeader pageTitle={title} actions={[backButton]} />

      {isLoadingDetail ? (
        <div className="flex h-64 items-center justify-center">
          <div className="h-8 w-8 animate-spin rounded-full border-2 border-dims-primary border-t-transparent" />
        </div>
      ) : isDetailError ? (
        <div className="rounded-lg border border-red-100 bg-red-50 px-4 py-6 text-sm text-red-700">
          <p className="font-medium">Couldn’t load this mapping.</p>
          <p className="mt-0.5 text-xs text-red-600">
            It may have been deleted, or something went wrong. Please try again.
          </p>
          <Button
            variant="outline"
            className="mt-3"
            type="button"
            onClick={() => detailQuery.refetch()}
          >
            Retry
          </Button>
        </div>
      ) : (
        <FormProvider {...methods}>
          {isView ? (
            <div className="flex flex-col gap-6">
              <section>
                <h3 className="mb-3 text-sm font-semibold text-dims-primary">
                  Mapping Details
                </h3>
                <MappingDetailsStep disabled />
              </section>
              <section>
                <h3 className="mb-3 text-sm font-semibold text-dims-primary">
                  Pages &amp; Data Points
                </h3>
                <MappingPagesStep disabled />
              </section>
            </div>
          ) : (
            <>
              <div className="mb-8 px-2">
                <Stepper
                  steps={MAPPING_WIZARD_STEPS}
                  currentStep={currentStep}
                />
              </div>

              <form id={FORM_ID} onSubmit={handleSubmit(onSubmit)}>
                {currentStep === 1 ? (
                  <MappingDetailsStep />
                ) : (
                  <MappingPagesStep />
                )}
              </form>

              <div className="mt-6 flex items-center justify-end gap-2">
                {footerActions}
              </div>
            </>
          )}
        </FormProvider>
      )}

      <ConfirmDialog
        isOpen={showLeaveConfirm}
        onClose={() => setShowLeaveConfirm(false)}
        onConfirm={leave}
        title="Discard unsaved changes?"
        description="This mapping has changes that haven't been saved. Leaving now will discard them."
        confirmLabel="Discard"
        variant="destructive"
      />
    </div>
  );
}
