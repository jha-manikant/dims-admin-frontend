"use client";

import { SlideDialog } from "@/components/common/SideDialog";
import { Stepper } from "@/components/common/Stepper";
import { useToast } from "@/components/common/toast/useToast";
import { MAPPING_WIZARD_STEPS } from "@/components/manage-data-points/manageDataPointsUtils";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/contexts/AuthContext";
import {
  DataPointMappingEntity,
  emptyMappingForm,
  MappingFormValues,
  toEntity,
  toFormValues,
  validateMappingArrays,
} from "@/lib/dims/mappings";
import { useEffect, useMemo, useState } from "react";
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
  selected?: DataPointMappingEntity | null;
  onSave: (mapping: DataPointMappingEntity) => void;
}

/**
 * The Add / Edit / View Mapping drawer. A single react-hook-form instance spans
 * both steps (nested field arrays for pages → data points must share one
 * control); the stepper + per-step footer drive navigation. View mode renders
 * both steps stacked and read-only.
 */
export default function AddEditMappingDrawer({
  isOpen,
  onClose,
  mode,
  selected,
  onSave,
}: AddEditMappingDrawerProps) {
  const { user } = useAuth();
  const { toast, toastSuccess } = useToast();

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

  const createdBy = useMemo(
    () =>
      [user?.firstName, user?.lastName].filter(Boolean).join(" ") ||
      user?.email ||
      "You",
    [user]
  );

  useEffect(() => {
    if (isOpen) {
      reset(
        mode === "add" || !selected
          ? emptyMappingForm()
          : toFormValues(selected)
      );
    }
  }, [isOpen, mode, selected, reset]);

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
    onSave(toEntity(values, createdBy, selected ?? undefined));
    toastSuccess(
      mode === "add" ? "Mapping created" : "Mapping updated",
      values.mappingName
    );
    handleClose();
  };

  const title =
    mode === "add"
      ? "Add a Mapping"
      : mode === "edit"
      ? "Edit Mapping"
      : "View Mapping";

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
      >
        Cancel
      </Button>
      <Button key="next" type="button" onClick={handleNext}>
        Next
      </Button>
    </>
  ) : (
    <>
      <Button key="back" type="button" variant="outline" onClick={handleBack}>
        Back
      </Button>
      <Button key="submit" type="submit" form={FORM_ID}>
        {mode === "add" ? "Save" : "Update"}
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
