"use client";

import FormInput from "@/components/common/form/FormInput";
import FormRadioGroup from "@/components/common/form/FormRadioGroup";
import FormSelect from "@/components/common/form/FormSelect";
import FormToggle from "@/components/common/form/FormToggle";
import { SlideDialog } from "@/components/common/SideDialog";
import { Button } from "@/components/ui/button";
import { useEffect } from "react";
import { Controller, useForm } from "react-hook-form";
import { PANEL_TEST_TYPE_OPTIONS } from "../sharedOptions";
import type { Panel } from "./panelsUtils";

interface Props {
  isOpen: boolean;
  onClose: () => void;
  defaultValues?: Partial<Panel>;
  mode: "add" | "edit";
}

interface PanelFormValues {
  panelName: string;
  isActive: boolean;
  testType: string;
  shortCode: string;
  transferCode: string;
  panelType: "internal" | "external";
}

const emptyDefaults: PanelFormValues = {
  panelName: "",
  isActive: true,
  testType: "",
  shortCode: "",
  transferCode: "",
  panelType: "internal",
};

const PANEL_TYPE_OPTIONS = [
  { label: "Internal", value: "internal" },
  { label: "External", value: "external" },
];

const formId = "add-edit-panel-form";

export default function AddEditPanelDrawer({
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
  } = useForm<PanelFormValues>({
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
      } as PanelFormValues);
    }
  }, [isOpen, defaultValues, reset]);

  const handleClose = () => {
    reset(emptyDefaults);
    onClose();
  };

  const onSubmit = (data: PanelFormValues) => {
    console.log("Submitted panel:", data);
    handleClose();
  };

  return (
    <SlideDialog
      isOpen={isOpen}
      onClose={handleClose}
      title={mode === "add" ? "Add Panels" : "Edit Panel"}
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
        className="flex flex-col gap-5"
      >
        <div className="grid grid-cols-3 gap-x-6 gap-y-4">
          <Controller
            control={control}
            name="panelName"
            rules={{ required: "Panel Name is required" }}
            render={({ field }) => (
              <FormInput
                label="Panel Name"
                required
                placeholder="Panel Name"
                error={errors.panelName?.message}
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
            name="testType"
            rules={{ required: "Test Type is required" }}
            render={({ field }) => (
              <FormSelect
                label="Test Type"
                required
                placeholder="Select"
                options={PANEL_TEST_TYPE_OPTIONS}
                value={field.value}
                onValueChange={field.onChange}
                error={errors.testType?.message}
              />
            )}
          />
        </div>

        <div className="grid grid-cols-2 gap-x-6 gap-y-4">
          <Controller
            control={control}
            name="shortCode"
            rules={{ required: "Panel Short Code is required" }}
            render={({ field }) => (
              <FormInput
                label="Panel Short Code"
                required
                placeholder="Panel Short Code"
                error={errors.shortCode?.message}
                {...field}
              />
            )}
          />

          <Controller
            control={control}
            name="transferCode"
            rules={{ required: "Panel Transfer Code is required" }}
            render={({ field }) => (
              <FormInput
                label="Panel Transfer Code"
                required
                placeholder="Panel Transfer  Code"
                error={errors.transferCode?.message}
                {...field}
              />
            )}
          />
        </div>

        <Controller
          control={control}
          name="panelType"
          render={({ field }) => (
            <FormRadioGroup
              label="Panel Type"
              options={PANEL_TYPE_OPTIONS}
              value={field.value}
              onChange={(v) => field.onChange(v as "internal" | "external")}
            />
          )}
        />

        <h3 className="text-base font-semibold text-gray-800 mt-2">
          Assays Information
        </h3>
        {/* Assays multi-select would go here once linked to assays data. */}
      </form>
    </SlideDialog>
  );
}
