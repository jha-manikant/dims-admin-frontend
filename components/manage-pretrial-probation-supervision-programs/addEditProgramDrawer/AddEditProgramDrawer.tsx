"use client";

import FormCheckbox from "@/components/common/form/FormCheckbox";
import FormInput from "@/components/common/form/FormInput";
import FormSelect from "@/components/common/form/FormSelect";
import { SlideDialog } from "@/components/common/SideDialog";
import { Button } from "@/components/ui/button";
import { useEffect } from "react";
import {
  Control,
  Controller,
  useFieldArray,
  useForm,
  useWatch,
} from "react-hook-form";

// ─── Types ───────────────────────────────────────────────────────────────────

export interface ModuleValue {
  name: string;
  enabled: boolean;
  aliasQuickBooks: string;
  billingStatus: string;
  groupId: string;
  customLabel: string;
}

export interface ProgramFormValues {
  entityName: string;
  contactPhone: string;
  email: string;
  address: string;
  city: string;
  state: string;
  zipcode: string;
  website: string;
  modules: ModuleValue[];
}

interface Props {
  isOpen: boolean;
  onClose: () => void;
  defaultValues?: Partial<Omit<ProgramFormValues, "modules">> & {
    modules?: ModuleValue[];
  };
  mode: "add" | "edit";
}

// ─── Static data ─────────────────────────────────────────────────────────────

export const MODULE_NAMES = [
  "Pretrial",
  "Victim Impact Panel",
  "Community Service",
  "Justice Council",
  "Bridges",
  "Private Monitoring",
  "Other Service",
  "Misdemeanor Probation",
  "Supervision",
  "New Mexico Navigator",
] as const;

const US_STATES = [
  { label: "Alabama", value: "AL" },
  { label: "Alaska", value: "AK" },
  { label: "Arizona", value: "AZ" },
  { label: "Arkansas", value: "AR" },
  { label: "California", value: "CA" },
  { label: "Colorado", value: "CO" },
  { label: "Connecticut", value: "CT" },
  { label: "Delaware", value: "DE" },
  { label: "Florida", value: "FL" },
  { label: "Georgia", value: "GA" },
  { label: "Hawaii", value: "HI" },
  { label: "Idaho", value: "ID" },
  { label: "Illinois", value: "IL" },
  { label: "Indiana", value: "IN" },
  { label: "Iowa", value: "IA" },
  { label: "Kansas", value: "KS" },
  { label: "Kentucky", value: "KY" },
  { label: "Louisiana", value: "LA" },
  { label: "Maine", value: "ME" },
  { label: "Maryland", value: "MD" },
  { label: "Massachusetts", value: "MA" },
  { label: "Michigan", value: "MI" },
  { label: "Minnesota", value: "MN" },
  { label: "Mississippi", value: "MS" },
  { label: "Missouri", value: "MO" },
  { label: "Montana", value: "MT" },
  { label: "Nebraska", value: "NE" },
  { label: "Nevada", value: "NV" },
  { label: "New Hampshire", value: "NH" },
  { label: "New Jersey", value: "NJ" },
  { label: "New Mexico", value: "NM" },
  { label: "New York", value: "NY" },
  { label: "North Carolina", value: "NC" },
  { label: "North Dakota", value: "ND" },
  { label: "Ohio", value: "OH" },
  { label: "Oklahoma", value: "OK" },
  { label: "Oregon", value: "OR" },
  { label: "Pennsylvania", value: "PA" },
  { label: "Rhode Island", value: "RI" },
  { label: "South Carolina", value: "SC" },
  { label: "South Dakota", value: "SD" },
  { label: "Tennessee", value: "TN" },
  { label: "Texas", value: "TX" },
  { label: "Utah", value: "UT" },
  { label: "Vermont", value: "VT" },
  { label: "Virginia", value: "VA" },
  { label: "Washington", value: "WA" },
  { label: "West Virginia", value: "WV" },
  { label: "Wisconsin", value: "WI" },
  { label: "Wyoming", value: "WY" },
];

const ALIAS_QUICKBOOKS_OPTIONS = [
  { label: "QuickBooks Online", value: "QBO" },
  { label: "QuickBooks Desktop", value: "QBD" },
];

const BILLING_STATUS_OPTIONS = [
  { label: "Active", value: "Active" },
  { label: "Inactive", value: "Inactive" },
  { label: "Pending", value: "Pending" },
  { label: "Suspended", value: "Suspended" },
];

// ─── Helpers ──────────────────────────────────────────────────────────────────

const buildDefaultModules = (overrides: ModuleValue[] = []): ModuleValue[] =>
  MODULE_NAMES.map((name) => {
    const existing = overrides.find((m) => m.name === name);
    return (
      existing ?? {
        name,
        enabled: false,
        aliasQuickBooks: "",
        billingStatus: "",
        groupId: "",
        customLabel: "",
      }
    );
  });

const emptyDefaults: ProgramFormValues = {
  entityName: "",
  contactPhone: "",
  email: "",
  address: "",
  city: "",
  state: "",
  zipcode: "",
  website: "",
  modules: buildDefaultModules(),
};

const formId = "add-edit-program-form";

// ─── Module row sub-component ─────────────────────────────────────────────────

interface ModuleRowProps {
  index: number;
  moduleName: string;
  control: Control<ProgramFormValues>;
}

function ModuleRow({ index, moduleName, control }: ModuleRowProps) {
  const enabled = !!useWatch({
    control,
    name: `modules.${index}.enabled` as never,
  });

  return (
    <>
      {/* Col 1: checkbox + module badge + custom label input */}
      <div className="flex items-center gap-2 min-w-0">
        <Controller
          control={control}
          name={`modules.${index}.enabled` as never}
          render={({ field }) => (
            <FormCheckbox
              checked={field.value as boolean}
              onCheckedChange={field.onChange}
            />
          )}
        />
        <span className="shrink-0 bg-dims-primary-tint text-dims-text-dark px-3 py-1.5 rounded-sm font-medium text-xs whitespace-nowrap grow">
          {moduleName}
        </span>
      </div>
      <div className="flex-1 min-w-0">
        <Controller
          control={control}
          name={`modules.${index}.customLabel` as never}
          render={({ field }) => (
            <FormInput
              placeholder="Type Here"
              disabled={!enabled}
              {...(field as React.InputHTMLAttributes<HTMLInputElement>)}
            />
          )}
        />
      </div>

      {/* Col 2: Alias Quick Books */}
      <Controller
        control={control}
        name={`modules.${index}.aliasQuickBooks` as never}
        render={({ field }) => (
          <FormSelect
            options={ALIAS_QUICKBOOKS_OPTIONS}
            value={field.value as string}
            onValueChange={field.onChange}
            disabled={!enabled}
            placeholder="Select"
          />
        )}
      />

      {/* Col 3: Billing Status */}
      <Controller
        control={control}
        name={`modules.${index}.billingStatus` as never}
        render={({ field }) => (
          <FormSelect
            options={BILLING_STATUS_OPTIONS}
            value={field.value as string}
            onValueChange={field.onChange}
            disabled={!enabled}
            placeholder="Select"
          />
        )}
      />

      {/* Col 4: Group ID */}
      <Controller
        control={control}
        name={`modules.${index}.groupId` as never}
        render={({ field }) => (
          <FormInput
            placeholder="Group ID"
            disabled={!enabled}
            {...(field as React.InputHTMLAttributes<HTMLInputElement>)}
          />
        )}
      />
    </>
  );
}

// ─── Main drawer ──────────────────────────────────────────────────────────────

export default function AddEditProgramDrawer({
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
  } = useForm<ProgramFormValues>({
    defaultValues: emptyDefaults,
  });

  const { fields } = useFieldArray({ control, name: "modules" });

  useEffect(() => {
    if (isOpen) {
      reset({
        ...emptyDefaults,
        ...defaultValues,
        modules: buildDefaultModules(defaultValues?.modules),
      });
    }
  }, [isOpen, defaultValues, reset]);

  const handleClose = () => {
    reset(emptyDefaults);
    onClose();
  };

  const onSubmit = (data: ProgramFormValues) => {
    console.log("Submitted:", data);
    handleClose();
  };

  return (
    <SlideDialog
      isOpen={isOpen}
      onClose={handleClose}
      title={mode === "add" ? "Add Program" : "Edit Program"}
      width="max-w-5xl"
      footerActions={
        <>
          <Button type="button" variant="outline" onClick={handleClose}>
            Cancel
          </Button>
          <Button type="submit" form={formId}>
            {mode === "add" ? "Save" : "Update"}
          </Button>
        </>
      }
    >
      <form
        id={formId}
        onSubmit={handleSubmit(onSubmit)}
        className="flex flex-col"
      >
        {/* ── Section A: Basic Information ── */}
        <div className="grid grid-cols-3 gap-x-6 gap-y-4">
          {/* Row 1 */}
          <Controller
            control={control}
            name="entityName"
            rules={{ required: "Entity name is required" }}
            render={({ field }) => (
              <FormInput
                label="Entity Name"
                required
                error={errors.entityName?.message}
                {...field}
              />
            )}
          />

          <Controller
            control={control}
            name="contactPhone"
            render={({ field }) => (
              <FormInput label="Contact Phone" type="tel" {...field} />
            )}
          />

          <Controller
            control={control}
            name="email"
            rules={{
              pattern: {
                value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                message: "Invalid email address",
              },
            }}
            render={({ field }) => (
              <FormInput
                label="Email"
                type="email"
                error={errors.email?.message}
                {...field}
              />
            )}
          />

          {/* Row 2: Address – full width */}
          <div className="col-span-3">
            <Controller
              control={control}
              name="address"
              render={({ field }) => <FormInput label="Address" {...field} />}
            />
          </div>

          {/* Row 3 */}
          <Controller
            control={control}
            name="city"
            render={({ field }) => <FormInput label="City" {...field} />}
          />

          <Controller
            control={control}
            name="state"
            render={({ field }) => (
              <FormSelect
                label="State"
                options={US_STATES}
                value={field.value}
                onValueChange={field.onChange}
                placeholder="Select state"
              />
            )}
          />

          <Controller
            control={control}
            name="zipcode"
            rules={{
              pattern: {
                value: /^\d{5}(-\d{4})?$/,
                message: "Invalid zipcode",
              },
            }}
            render={({ field }) => (
              <FormInput
                label="Zipcode"
                error={errors.zipcode?.message}
                {...field}
              />
            )}
          />

          {/* Row 4: Website – full width */}
          <div className="col-span-3">
            <Controller
              control={control}
              name="website"
              render={({ field }) => (
                <FormInput label="Website" type="url" {...field} />
              )}
            />
          </div>
        </div>

        <hr className="my-6 border-gray-200" />

        {/* ── Section B: Modules ── */}
        <h3 className="text-base font-semibold text-gray-800 mb-4">
          Select Modules
        </h3>

        <div className="grid grid-cols-5 gap-x-6 gap-y-4 items-center">
          {/* Column headers */}
          <div className="text-sm font-semibold text-gray-600">
            Module Selector
          </div>
          <div />
          <div className="text-sm font-semibold text-gray-600">
            Alias Quick Books
          </div>
          <div className="text-sm font-semibold text-gray-600">
            Billing Status
          </div>
          <div className="text-sm font-semibold text-gray-600">Group ID</div>

          {/* Module rows — each ModuleRow returns a Fragment with 4 grid cells */}
          {fields.map((field, index) => (
            <ModuleRow
              key={field.id}
              index={index}
              moduleName={field.name}
              control={control}
            />
          ))}
        </div>
      </form>
    </SlideDialog>
  );
}
