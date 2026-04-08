"use client";

import FormInput from "@/components/common/form/FormInput";
import FormSelect from "@/components/common/form/FormSelect";
import FormToggle from "@/components/common/form/FormToggle";
import { SlideDialog } from "@/components/common/SideDialog";
import { Button } from "@/components/ui/button";
import { useEffect } from "react";
import { Controller, useForm } from "react-hook-form";
import {
  ASSAY_RESULT_VALUE_OPTIONS,
  ASSAY_TYPE_OPTIONS,
} from "../sharedOptions";
import type { Assay } from "./assaysUtils";

interface Props {
  isOpen: boolean;
  onClose: () => void;
  defaultValues?: Partial<Assay>;
  mode: "add" | "edit";
}

interface AssayFormValues {
  assayName: string;
  isActive: boolean;
  shortCode: string;
  transferCode: string;
  assayType: string;
  assayResultValue: string;
  units: string;
  referenceRange: string;
  sortingPriority: string;
}

const emptyDefaults: AssayFormValues = {
  assayName: "",
  isActive: true,
  shortCode: "",
  transferCode: "",
  assayType: "",
  assayResultValue: "",
  units: "",
  referenceRange: "",
  sortingPriority: "",
};

const formId = "add-edit-assay-form";

export default function AddEditAssayDrawer({
  isOpen,
  onClose,
  defaultValues,
  mode,
}: Props) {
  const {
    control,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<AssayFormValues>({
    defaultValues: emptyDefaults,
  });

  useEffect(() => {
    if (isOpen) {
      reset({
        ...emptyDefaults,
        ...(defaultValues
          ? {
              ...defaultValues,
              isActive: defaultValues.status
                ? defaultValues.status === "active"
                : true,
            }
          : {}),
      } as AssayFormValues);
    }
  }, [isOpen, defaultValues, reset]);

  const handleClose = () => {
    reset(emptyDefaults);
    onClose();
  };

  const onSubmit = (data: AssayFormValues) => {
    console.log("Submitted assay:", data);
    handleClose();
  };

  return (
    <SlideDialog
      isOpen={isOpen}
      onClose={handleClose}
      title={mode === "add" ? "Add Assays" : "Edit Assay"}
      width="max-w-2xl"
      footerActions={
        <>
          <Button type="button" variant="outline" onClick={handleClose}>
            Cancel
          </Button>
          <Button type="button" onClick={handleSubmit(onSubmit)}>
            {mode === "add" ? "Save" : "Update"}
          </Button>
        </>
      }
    >
      <form
        id={formId}
        onSubmit={(e) => e.preventDefault()}
        className="grid grid-cols-2 gap-x-6 gap-y-4"
      >
        <Controller
          control={control}
          name="assayName"
          rules={{ required: "Assay Name is required" }}
          render={({ field }) => (
            <FormInput
              label="Assay Name"
              required
              placeholder="Assay Name"
              error={errors.assayName?.message}
              {...field}
            />
          )}
        />

        <Controller
          control={control}
          name="isActive"
          render={({ field }) => (
            <FormToggle
              label="Status"
              checked={field.value}
              onCheckedChange={field.onChange}
              statusText={{ on: "Active", off: "Inactive" }}
            />
          )}
        />

        <Controller
          control={control}
          name="shortCode"
          rules={{ required: "Assay Short Code is required" }}
          render={({ field }) => (
            <FormInput
              label="Assay Short Code"
              required
              placeholder="Assay Short Code"
              error={errors.shortCode?.message}
              {...field}
            />
          )}
        />

        <Controller
          control={control}
          name="transferCode"
          rules={{ required: "Assay Transfer Code is required" }}
          render={({ field }) => (
            <FormInput
              label="Assay Transfer Code"
              required
              placeholder="Assay Transfer  Code"
              error={errors.transferCode?.message}
              {...field}
            />
          )}
        />

        <Controller
          control={control}
          name="assayType"
          rules={{ required: "Assay Type is required" }}
          render={({ field }) => (
            <FormSelect
              label="Assay Type"
              required
              placeholder="Select"
              options={ASSAY_TYPE_OPTIONS}
              value={field.value}
              onValueChange={field.onChange}
              error={errors.assayType?.message}
            />
          )}
        />

        <div />

        <Controller
          control={control}
          name="assayResultValue"
          render={({ field }) => (
            <FormSelect
              label="Assay Result Value"
              placeholder="Select"
              options={ASSAY_RESULT_VALUE_OPTIONS}
              value={field.value}
              onValueChange={field.onChange}
            />
          )}
        />

        <div />

        <Controller
          control={control}
          name="units"
          render={({ field }) => (
            <FormInput label="Units" placeholder="Units" {...field} />
          )}
        />

        <Controller
          control={control}
          name="referenceRange"
          render={({ field }) => (
            <FormInput
              label="Reference Range"
              placeholder="Reference Range"
              {...field}
            />
          )}
        />

        <Controller
          control={control}
          name="sortingPriority"
          render={({ field }) => (
            <FormInput
              label="Sorting Priority"
              placeholder="SortingPriority"
              {...field}
            />
          )}
        />
      </form>
    </SlideDialog>
  );
}
