"use client";

import { SlideDialog } from "@/components/common/SideDialog";
import { Stepper } from "@/components/common/Stepper";
import { useToast } from "@/components/common/toast/useToast";
import { MAPPING_WIZARD_STEPS } from "@/components/manage-data-points/manageDataPointsUtils";
import { Button } from "@/components/ui/button";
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
import { useEffect, useState } from "react";
import { FormProvider, useForm } from "react-hook-form";
import MappingDetailsStep from "./MappingDetailsStep";
import MappingPagesStep from "./MappingPagesStep";

const FORM_ID = "add-edit-mapping-form";
const LAST_STEP = MAPPING_WIZARD_STEPS.length;

export type MappingDrawerMode = "add" | "edit" | "view";

interface AddEditMappingDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  mode: MappingDrawerMode;
  /** The mapping to edit/view; omitted in "add" mode. Its detail is fetched. */
  mappingId?: string;
}

/**
 * The Add / Edit / View Mapping drawer. A single react-hook-form instance spans
 * both steps (nested field arrays for pages → data points must share one
 * control); the stepper + per-step footer drive navigation. View mode renders
 * both steps stacked and read-only.
 *
 * Edit/View fetch the full nested mapping on open (the list only carries
 * summaries); the form resets once that detail resolves. Submitting runs the
 * create/update mutation — the server owns ids / createdBy / timestamps.
 */
export default function AddEditMappingDrawer({
  isOpen,
  onClose,
  mode,
  mappingId,
}: AddEditMappingDrawerProps) {
  const { toast, toastSuccess, toastError } = useToast();

  const methods = useForm<MappingFormValues>({
    defaultValues: emptyMappingForm(),
    // Step-1 errors are produced by `trigger` in handleNext, which does not set
    // `isSubmitted`. Without onChange mode RHF won't re-validate on edit, so the
    // "required" errors would linger even after the fields are filled.
    mode: "onChange",
  });
  const { handleSubmit, reset, trigger } = methods;
  const [currentStep, setCurrentStep] = useState(1);

  const isView = mode === "view";
  const isEditOrView = mode !== "add";

  // Fetch the full nested detail for edit/view (list rows are summaries only).
  const detailQuery = useDataPointMapping(mappingId, isOpen && isEditOrView);
  const detail = detailQuery.data;
  const isLoadingDetail =
    isEditOrView && !!mappingId && (detailQuery.isLoading || detailQuery.isFetching);
  const isDetailError = isEditOrView && !!mappingId && detailQuery.isError;

  const createMutation = useCreateDataPointMapping();
  const updateMutation = useUpdateDataPointMapping();
  const isSaving = createMutation.isPending || updateMutation.isPending;

  useEffect(() => {
    if (!isOpen) return;
    if (mode === "add") {
      reset(emptyMappingForm());
      return;
    }
    if (detail) reset(toFormValues(detail));
  }, [isOpen, mode, detail, reset]);

  const handleClose = () => {
    reset(emptyMappingForm());
    setCurrentStep(1);
    onClose();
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
      handleClose();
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

  const title =
    mode === "add"
      ? "Add a Mapping"
      : mode === "edit"
      ? "Edit Mapping"
      : "View Mapping";

  const isBusy = isSaving || isLoadingDetail;

  // NOTE: the `key`s are load-bearing. Across a step change React reconciles the
  // footer by position; without distinct keys it would REUSE the same <button>
  // DOM node, mutating the step-1 "Next" (type="button") into the step-2 submit
  // button in place — so the very click that advances to step 2 then triggers
  // that node's submit activation behavior and saves prematurely. Distinct keys
  // force "Next" to unmount and a fresh submit button to mount instead.
  const footerActions = isView ? (
    <Button key="close" type="button" variant="outline" onClick={handleClose}>
      Close
    </Button>
  ) : currentStep === 1 ? (
    <>
      <Button
        key="cancel"
        type="button"
        variant="outline"
        onClick={handleClose}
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
        key="back"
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
    <SlideDialog
      isOpen={isOpen}
      onClose={handleClose}
      title={title}
      width="max-w-3xl"
      footerActions={footerActions}
    >
      <FormProvider {...methods}>
        {isLoadingDetail ? (
          <div className="flex h-48 items-center justify-center">
            <div className="h-8 w-8 animate-spin rounded-full border-2 border-dims-primary border-t-transparent" />
          </div>
        ) : isDetailError ? (
          <div className="rounded-lg border border-red-100 bg-red-50 px-4 py-6 text-sm text-red-700">
            <p className="font-medium">Couldn’t load this mapping.</p>
            <p className="mt-0.5 text-xs text-red-600">
              Something went wrong fetching the mapping details. Please try
              again.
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
        ) : isView ? (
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
            <Stepper
              steps={MAPPING_WIZARD_STEPS}
              currentStep={currentStep}
              className="mb-6"
            />
            <form id={FORM_ID} onSubmit={handleSubmit(onSubmit)}>
              {currentStep === 1 ? (
                <MappingDetailsStep />
              ) : (
                <MappingPagesStep />
              )}
            </form>
          </>
        )}
      </FormProvider>
    </SlideDialog>
  );
}
