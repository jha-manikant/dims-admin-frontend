"use client";

import FormInput from "@/components/common/form/FormInput";
import FormSelect from "@/components/common/form/FormSelect";
import FormTextarea from "@/components/common/form/FormTextarea";
import { SlideDialog } from "@/components/common/SideDialog";
import { Switch } from "@/components/ui/switch";
import { Button } from "@/components/ui/button";
import { useEffect } from "react";
import { Controller, useForm, useWatch } from "react-hook-form";

// ─── Types ───────────────────────────────────────────────────────────────────

export interface StepsUserFormValues {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  address: string;
  postalCode: string;
  city: string;
  state: string;
  fax: string;
  emergencyNumber: string;
  password: string;
  confirmPassword: string;
  entityId: string;
  status: boolean;
  notes: string;
}

interface Props {
  isOpen: boolean;
  onClose: () => void;
  defaultValues?: Partial<StepsUserFormValues>;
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

// Populated from manageStepsEntityDummyData — replace with API call in production
const ENTITY_OPTIONS = [
  { label: "demo", value: "demo" },
  { label: "Testing1", value: "Testing1" },
  { label: "Demo Court", value: "Demo Court" },
  { label: "Steps Demo", value: "Steps Demo" },
  { label: "STEPs Test", value: "STEPs Test" },
];

// ─── Helpers ──────────────────────────────────────────────────────────────────

const emptyDefaults: StepsUserFormValues = {
  firstName: "",
  lastName: "",
  email: "",
  phone: "",
  address: "",
  postalCode: "",
  city: "",
  state: "",
  fax: "",
  emergencyNumber: "",
  password: "",
  confirmPassword: "",
  entityId: "",
  status: true,
  notes: "",
};

const formId = "add-edit-steps-user-form";

// ─── Main drawer ──────────────────────────────────────────────────────────────

export default function AddEditStepsUserDrawer({
  isOpen,
  onClose,
  defaultValues,
  mode,
}: Props) {
  const {
    control,
    handleSubmit,
    reset,
    formState: { errors, isValid },
  } = useForm<StepsUserFormValues>({
    defaultValues: emptyDefaults,
    mode: "onChange",
  });

  const password = useWatch({ control, name: "password" });

  useEffect(() => {
    if (isOpen) {
      reset({
        ...emptyDefaults,
        ...defaultValues,
        password: "",
        confirmPassword: "",
      });
    }
  }, [isOpen, defaultValues, reset]);

  const handleClose = () => {
    reset(emptyDefaults);
    onClose();
  };

  const onSubmit = (data: StepsUserFormValues) => {
    console.log("Submitted:", data);
    handleClose();
  };

  return (
    <SlideDialog
      isOpen={isOpen}
      onClose={handleClose}
      title={mode === "add" ? "Add User" : "Edit User"}
      width="max-w-3xl"
      footerActions={
        <>
          <Button type="button" variant="outline" onClick={handleClose}>
            Cancel
          </Button>
          <Button type="submit" form={formId} disabled={!isValid}>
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
        <div className="grid grid-cols-2 gap-x-6 gap-y-5">
          {/* Row 1: First Name / Last Name */}
          <Controller
            control={control}
            name="firstName"
            rules={{ required: "First name is required" }}
            render={({ field }) => (
              <FormInput
                label="First Name"
                required
                error={errors.firstName?.message}
                {...field}
              />
            )}
          />

          <Controller
            control={control}
            name="lastName"
            rules={{ required: "Last name is required" }}
            render={({ field }) => (
              <FormInput
                label="Last Name"
                required
                error={errors.lastName?.message}
                {...field}
              />
            )}
          />

          {/* Row 2: Email / Phone */}
          <Controller
            control={control}
            name="email"
            rules={{
              required: "Email is required",
              pattern: {
                value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                message: "Invalid email address",
              },
            }}
            render={({ field }) => (
              <FormInput
                label="Email"
                type="email"
                required
                error={errors.email?.message}
                {...field}
              />
            )}
          />

          <Controller
            control={control}
            name="phone"
            render={({ field }) => (
              <FormInput label="Phone" type="tel" {...field} />
            )}
          />

          {/* Row 3: Address / Postal Code */}
          <Controller
            control={control}
            name="address"
            render={({ field }) => <FormInput label="Address" {...field} />}
          />

          <Controller
            control={control}
            name="postalCode"
            rules={{
              pattern: {
                value: /^\d+$/,
                message: "Postal code must be numeric",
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

          {/* Row 4: City / State */}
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

          {/* Row 5: Fax / Emergency Number */}
          <Controller
            control={control}
            name="fax"
            render={({ field }) => <FormInput label="Fax" {...field} />}
          />

          <Controller
            control={control}
            name="emergencyNumber"
            render={({ field }) => (
              <FormInput label="Emergency Number" type="tel" {...field} />
            )}
          />

          {/* Row 6: Password / Confirm Password */}
          <Controller
            control={control}
            name="password"
            rules={{
              required: mode === "add" ? "Password is required" : false,
              minLength: {
                value: 8,
                message: "Password must be at least 8 characters",
              },
            }}
            render={({ field }) => (
              <FormInput
                label="Password"
                type="password"
                required={mode === "add"}
                error={errors.password?.message}
                {...field}
              />
            )}
          />

          <Controller
            control={control}
            name="confirmPassword"
            rules={{
              required:
                mode === "add" ? "Please confirm your password" : false,
              validate: (val) =>
                !password || val === password || "Passwords do not match",
            }}
            render={({ field }) => (
              <FormInput
                label="Confirm Password"
                type="password"
                required={mode === "add"}
                error={errors.confirmPassword?.message}
                {...field}
              />
            )}
          />

          {/* Row 7: Entity / Status */}
          <Controller
            control={control}
            name="entityId"
            rules={{ required: "Entity is required" }}
            render={({ field }) => (
              <FormSelect
                label="Entity"
                required
                options={ENTITY_OPTIONS}
                value={field.value}
                onValueChange={field.onChange}
                placeholder="Select entity"
                error={errors.entityId?.message}
              />
            )}
          />

          <Controller
            control={control}
            name="status"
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

          {/* Row 8: Notes (full width) */}
          <div className="col-span-2">
            <Controller
              control={control}
              name="notes"
              render={({ field }) => (
                <FormTextarea label="Notes" rows={3} {...field} />
              )}
            />
          </div>
        </div>
      </form>
    </SlideDialog>
  );
}
