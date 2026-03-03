"use client";

import FormCheckbox from "@/components/common/form/FormCheckbox";
import FormInput from "@/components/common/form/FormInput";
import FormSelect from "@/components/common/form/FormSelect";
import FormTextarea from "@/components/common/form/FormTextarea";
import { SlideDialog } from "@/components/common/SideDialog";
import { Switch } from "@/components/ui/switch";
import { Button } from "@/components/ui/button";
import { useEffect } from "react";
import { Controller, useForm } from "react-hook-form";

// ─── Types ───────────────────────────────────────────────────────────────────

export interface AgencyProviderFormValues {
  agencyName: string;
  email: string;
  phone: string;
  courtId: string;
  city: string;
  state: string;
  postalCode: string;
  faxNumber: string;
  isActive: boolean;
  address: string;
  isMatProvider: boolean;
}

interface Props {
  isOpen: boolean;
  onClose: () => void;
  defaultValues?: Partial<AgencyProviderFormValues>;
  mode: "add" | "edit";
}

// ─── Static data ─────────────────────────────────────────────────────────────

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

// Replace with API-fetched court list in production
const COURT_OPTIONS = [
  {
    label: "1st JD Adult Treatment Court - Rio Arriba, NM",
    value: "court-1",
  },
  {
    label: "2nd JD Adult Treatment Court - Bernalillo, NM",
    value: "court-2",
  },
  {
    label: "3rd JD Adult Treatment Court - Doña Ana, NM",
    value: "court-3",
  },
];

// ─── Helpers ──────────────────────────────────────────────────────────────────

const emptyDefaults: AgencyProviderFormValues = {
  agencyName: "",
  email: "",
  phone: "",
  courtId: "",
  city: "",
  state: "",
  postalCode: "",
  faxNumber: "",
  isActive: true,
  address: "",
  isMatProvider: false,
};

const formId = "add-edit-agency-provider-form";

// ─── Main drawer ──────────────────────────────────────────────────────────────

export default function AddEditAgencyProviderDrawer({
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
  } = useForm<AgencyProviderFormValues>({
    defaultValues: emptyDefaults,
  });

  useEffect(() => {
    if (isOpen) {
      reset({ ...emptyDefaults, ...defaultValues });
    }
  }, [isOpen, defaultValues, reset]);

  const handleClose = () => {
    reset(emptyDefaults);
    onClose();
  };

  const onSubmit = (data: AgencyProviderFormValues) => {
    console.log("Submitted:", data);
    handleClose();
  };

  return (
    <SlideDialog
      isOpen={isOpen}
      onClose={handleClose}
      title={mode === "add" ? "Add Agency/Provider" : "Edit Agency/Provider"}
      width="max-w-3xl"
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
        <div className="grid grid-cols-3 gap-x-6 gap-y-5">
          {/* Row 1: Agency Name / Email / Phone */}
          <Controller
            control={control}
            name="agencyName"
            rules={{ required: "Agency/Provider name is required" }}
            render={({ field }) => (
              <FormInput
                label="Agency/Provider Name"
                required
                error={errors.agencyName?.message}
                {...field}
              />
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
                label="Email Address"
                type="email"
                error={errors.email?.message}
                {...field}
              />
            )}
          />

          <Controller
            control={control}
            name="phone"
            rules={{ required: "Phone number is required" }}
            render={({ field }) => (
              <FormInput
                label="Phone No."
                type="tel"
                required
                error={errors.phone?.message}
                {...field}
              />
            )}
          />

          {/* Row 2: Court (full width) */}
          <div className="col-span-3">
            <Controller
              control={control}
              name="courtId"
              rules={{ required: "Court is required" }}
              render={({ field }) => (
                <FormSelect
                  label="Court Associated with Agency/Provider"
                  required
                  options={COURT_OPTIONS}
                  value={field.value}
                  onValueChange={field.onChange}
                  placeholder="Select Court"
                  error={errors.courtId?.message}
                />
              )}
            />
          </div>

          {/* Row 3: City / State / Postal Code */}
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
            name="postalCode"
            rules={{
              pattern: {
                value: /^\d{5}(-\d{4})?$/,
                message: "Invalid postal code",
              },
            }}
            render={({ field }) => (
              <FormInput
                label="Postal Code"
                error={errors.postalCode?.message}
                {...field}
              />
            )}
          />

          {/* Row 4: Fax Number / Status toggle */}
          <Controller
            control={control}
            name="faxNumber"
            render={({ field }) => <FormInput label="Fax Number" {...field} />}
          />

          <Controller
            control={control}
            name="isActive"
            render={({ field }) => (
              <div className="flex flex-col gap-1">
                <span className="text-sm font-medium text-gray-700">
                  Status
                </span>
                <div className="flex items-center gap-3 h-10">
                  <Switch
                    checked={field.value}
                    onCheckedChange={field.onChange}
                  />
                  <span className="text-sm text-gray-500">
                    {field.value ? "Active" : "Inactive"}
                  </span>
                </div>
              </div>
            )}
          />

          {/* Row 5: Address (full width) */}
          <div className="col-span-3">
            <Controller
              control={control}
              name="address"
              render={({ field }) => (
                <FormTextarea label="Address" rows={4} {...field} />
              )}
            />
          </div>

          {/* Row 6: Is MAT Provider checkbox */}
          <div className="col-span-3">
            <Controller
              control={control}
              name="isMatProvider"
              render={({ field }) => (
                <FormCheckbox
                  label="Is MAT Provider?"
                  checked={field.value}
                  onCheckedChange={field.onChange}
                />
              )}
            />
          </div>
        </div>
      </form>
    </SlideDialog>
  );
}
