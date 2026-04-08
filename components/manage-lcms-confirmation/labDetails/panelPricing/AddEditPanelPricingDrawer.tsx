"use client";

import FormInput from "@/components/common/form/FormInput";
import FormSelect from "@/components/common/form/FormSelect";
import FormToggle from "@/components/common/form/FormToggle";
import { SlideDialog } from "@/components/common/SideDialog";
import { Button } from "@/components/ui/button";
import { useEffect } from "react";
import { Controller, useForm } from "react-hook-form";
import type { PanelPricing } from "./panelPricingUtils";

interface Props {
  isOpen: boolean;
  onClose: () => void;
  defaultValues?: Partial<PanelPricing>;
  mode: "add" | "edit";
  panelOptions?: { label: string; value: string }[];
}

interface PanelPricingFormValues {
  panelName: string;
  isActive: boolean;
  labPrice1: string;
  labPrice2: string;
  dimsPrice1: string;
  dimsPrice2: string;
}

const emptyDefaults: PanelPricingFormValues = {
  panelName: "",
  isActive: true,
  labPrice1: "",
  labPrice2: "",
  dimsPrice1: "",
  dimsPrice2: "",
};

const formId = "add-edit-panel-pricing-form";

export default function AddEditPanelPricingDrawer({
  isOpen,
  onClose,
  defaultValues,
  mode,
  panelOptions = [],
}: Props) {
  const {
    control,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<PanelPricingFormValues>({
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
      } as PanelPricingFormValues);
    }
  }, [isOpen, defaultValues, reset]);

  const handleClose = () => {
    reset(emptyDefaults);
    onClose();
  };

  const onSubmit = (data: PanelPricingFormValues) => {
    console.log("Submitted panel pricing:", data);
    handleClose();
  };

  return (
    <SlideDialog
      isOpen={isOpen}
      onClose={handleClose}
      title={mode === "add" ? "Add Panel Pricing" : "Edit Panel Pricing"}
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
          name="panelName"
          rules={{ required: "Panel Name is required" }}
          render={({ field }) => (
            <FormSelect
              label="Panel Name"
              required
              placeholder="Select"
              options={panelOptions}
              value={field.value}
              onValueChange={field.onChange}
              error={errors.panelName?.message}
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
          name="labPrice1"
          rules={{ required: "Lab Price 1 is required" }}
          render={({ field }) => (
            <FormInput
              label="Lab Price 1"
              required
              placeholder="Lab Price 1"
              error={errors.labPrice1?.message}
              {...field}
            />
          )}
        />

        <Controller
          control={control}
          name="labPrice2"
          rules={{ required: "Lab Price 2 is required" }}
          render={({ field }) => (
            <FormInput
              label="Lab Price 2"
              required
              placeholder="Lab Price 2"
              error={errors.labPrice2?.message}
              {...field}
            />
          )}
        />

        <Controller
          control={control}
          name="dimsPrice1"
          rules={{ required: "Dims Price 1 is required" }}
          render={({ field }) => (
            <FormInput
              label="Dims Price 1"
              required
              placeholder="Dims Price 1"
              error={errors.dimsPrice1?.message}
              {...field}
            />
          )}
        />

        <Controller
          control={control}
          name="dimsPrice2"
          rules={{ required: "Dims Price 2 is required" }}
          render={({ field }) => (
            <FormInput
              label="Dims Price 2"
              required
              placeholder="Dims Price 2"
              error={errors.dimsPrice2?.message}
              {...field}
            />
          )}
        />
      </form>
    </SlideDialog>
  );
}
