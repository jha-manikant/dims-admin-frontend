"use client";

import FormFileUpload from "@/components/common/form/FormFileUpload";
import FormInput from "@/components/common/form/FormInput";
import FormSelect from "@/components/common/form/FormSelect";
import { SlideDialog } from "@/components/common/SideDialog";
import { Button } from "@/components/ui/button";
import { useEffect } from "react";
import { Controller, useForm } from "react-hook-form";

export interface LabFormValues {
  entityName: string;
  entityDescription?: string;
  contactPhone?: string;
  email?: string;
  address: string;
  city: string;
  state: string;
  zipcode: string;
  website?: string;
  entityType: string;
  cliaId?: string;
  labDirectorName?: string;
  fax?: string;
  lic?: string;
  uploadLeftLogo?: File | null;
  uploadRightLogo?: File | null;
  aliasQuickBooks?: string;
  billingStatus?: string;
  groupId?: string;
}

interface Props {
  isOpen: boolean;
  onClose: () => void;
  defaultValues?: Partial<Omit<LabFormValues, "uploadLeftLogo" | "uploadRightLogo">>;
  mode: "add" | "edit";
}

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

const ENTITY_TYPES = [
  { label: "Hospital", value: "Hospital" },
  { label: "Clinic", value: "Clinic" },
  { label: "Laboratory", value: "Laboratory" },
  { label: "Judicial District", value: "Judicial District" },
  { label: "Drug Testing Center", value: "Drug Testing Center" },
  { label: "Rehabilitation Center", value: "Rehabilitation Center" },
];

const ALIAS_QUICKBOOKS_OPTIONS = [
  { label: "None", value: "" },
  { label: "QuickBooks Online", value: "QBO" },
  { label: "QuickBooks Desktop", value: "QBD" },
];

const BILLING_STATUS_OPTIONS = [
  { label: "Active", value: "Active" },
  { label: "Inactive", value: "Inactive" },
  { label: "Pending", value: "Pending" },
  { label: "Suspended", value: "Suspended" },
];

const emptyDefaults: LabFormValues = {
  entityName: "",
  entityDescription: "",
  contactPhone: "",
  email: "",
  address: "",
  city: "",
  state: "",
  zipcode: "",
  website: "",
  entityType: "",
  cliaId: "",
  labDirectorName: "",
  fax: "",
  lic: "",
  uploadLeftLogo: null,
  uploadRightLogo: null,
  aliasQuickBooks: "",
  billingStatus: "",
  groupId: "",
};

const formId = "add-edit-lab-form";

export default function AddEditLabDrawer({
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
  } = useForm<LabFormValues>({
    defaultValues: emptyDefaults,
  });

  useEffect(() => {
    if (isOpen) {
      reset({
        ...emptyDefaults,
        ...defaultValues,
        uploadLeftLogo: null,
        uploadRightLogo: null,
      });
    }
  }, [isOpen, defaultValues, reset]);

  const handleClose = () => {
    reset(emptyDefaults);
    onClose();
  };

  const onSubmit = (data: LabFormValues) => {
    console.log("Submitted:", data);
    handleClose();
  };

  return (
    <SlideDialog
      isOpen={isOpen}
      onClose={handleClose}
      title={mode === "add" ? "Add Lab" : "Edit Lab"}
      width="max-w-2xl"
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
        className="grid grid-cols-2 gap-x-6 gap-y-4"
      >
        {/* Row 1: Entity Name | Entity Description */}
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
          name="entityDescription"
          render={({ field }) => (
            <FormInput label="Entity Description" {...field} />
          )}
        />

        {/* Row 2: Contact Phone | Email */}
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
          render={({ field }) => (
            <FormInput label="Email" type="email" {...field} />
          )}
        />

        {/* Row 3: Address — full width */}
        <div className="col-span-2">
          <Controller
            control={control}
            name="address"
            rules={{ required: "Address is required" }}
            render={({ field }) => (
              <FormInput
                label="Address"
                required
                error={errors.address?.message}
                {...field}
              />
            )}
          />
        </div>

        {/* Row 4: City | State | Zipcode — 3-column sub-grid spanning full width */}
        <div className="col-span-2 grid grid-cols-3 gap-6">
          <Controller
            control={control}
            name="city"
            rules={{ required: "City is required" }}
            render={({ field }) => (
              <FormInput
                label="City"
                required
                error={errors.city?.message}
                {...field}
              />
            )}
          />

          <Controller
            control={control}
            name="state"
            rules={{ required: "State is required" }}
            render={({ field }) => (
              <FormSelect
                label="State"
                required
                options={US_STATES}
                value={field.value}
                onValueChange={field.onChange}
                error={errors.state?.message}
                placeholder="Select state"
              />
            )}
          />

          <Controller
            control={control}
            name="zipcode"
            rules={{ required: "Zipcode is required" }}
            render={({ field }) => (
              <FormInput
                label="Zipcode"
                required
                error={errors.zipcode?.message}
                {...field}
              />
            )}
          />
        </div>

        {/* Row 5: Website | Entity Type */}
        <Controller
          control={control}
          name="website"
          render={({ field }) => (
            <FormInput label="Website" type="url" {...field} />
          )}
        />

        <Controller
          control={control}
          name="entityType"
          rules={{ required: "Entity type is required" }}
          render={({ field }) => (
            <FormSelect
              label="Entity Type"
              required
              options={ENTITY_TYPES}
              value={field.value}
              onValueChange={field.onChange}
              error={errors.entityType?.message}
              placeholder="Select type"
            />
          )}
        />

        {/* Row 6: CLIA ID | Lab Director Name */}
        <Controller
          control={control}
          name="cliaId"
          render={({ field }) => <FormInput label="CLIA ID" {...field} />}
        />

        <Controller
          control={control}
          name="labDirectorName"
          render={({ field }) => (
            <FormInput label="Lab Director Name" {...field} />
          )}
        />

        {/* Row 7: Fax | LIC */}
        <Controller
          control={control}
          name="fax"
          render={({ field }) => <FormInput label="Fax" {...field} />}
        />

        <Controller
          control={control}
          name="lic"
          render={({ field }) => <FormInput label="LIC" {...field} />}
        />

        {/* Row 8: Upload Left Logo | Upload Right Logo */}
        <Controller
          control={control}
          name="uploadLeftLogo"
          render={({ field }) => (
            <FormFileUpload
              label="Upload Left Logo"
              accept="image/*"
              value={field.value ?? null}
              onChange={field.onChange}
            />
          )}
        />

        <Controller
          control={control}
          name="uploadRightLogo"
          render={({ field }) => (
            <FormFileUpload
              label="Upload Right Logo"
              accept="image/*"
              value={field.value ?? null}
              onChange={field.onChange}
            />
          )}
        />

        {/* Row 9: Alias Quick Books | Billing Status */}
        <Controller
          control={control}
          name="aliasQuickBooks"
          render={({ field }) => (
            <FormSelect
              label="Alias Quick Books"
              options={ALIAS_QUICKBOOKS_OPTIONS}
              value={field.value}
              onValueChange={field.onChange}
              placeholder="Select"
            />
          )}
        />

        <Controller
          control={control}
          name="billingStatus"
          render={({ field }) => (
            <FormSelect
              label="Billing Status"
              options={BILLING_STATUS_OPTIONS}
              value={field.value}
              onValueChange={field.onChange}
              placeholder="Select"
            />
          )}
        />

        {/* Row 10: Group ID | empty */}
        <Controller
          control={control}
          name="groupId"
          render={({ field }) => <FormInput label="Group ID" {...field} />}
        />

        {/* empty right cell */}
        <div />
      </form>
    </SlideDialog>
  );
}
