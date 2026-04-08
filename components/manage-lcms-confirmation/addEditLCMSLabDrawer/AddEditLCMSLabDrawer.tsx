"use client";

import FormInput from "@/components/common/form/FormInput";
import FormSelect from "@/components/common/form/FormSelect";
import { SlideDialog } from "@/components/common/SideDialog";
import { Button } from "@/components/ui/button";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { Controller, useForm } from "react-hook-form";

// ─── Types ───────────────────────────────────────────────────────────────────

export interface LCMSLabFormValues {
  businessName: string;
  friendlyName: string;
  timezone: string;
  barcodeLength: string;
  aliasQuickBooks: string;
  billingStatus: string;
  groupId: string;
}

interface Props {
  isOpen: boolean;
  onClose: () => void;
  defaultValues?: Partial<LCMSLabFormValues>;
  mode: "add" | "edit";
}

// ─── Static data ─────────────────────────────────────────────────────────────

const TIMEZONE_OPTIONS = [
  { label: "(GMT-12:00) International Date Line West", value: "GMT-12:00" },
  { label: "(GMT-11:00) Midway Island, Samoa", value: "GMT-11:00" },
  { label: "(GMT-10:00) Hawaii", value: "GMT-10:00" },
  { label: "(GMT-09:00) Alaska", value: "GMT-09:00" },
  { label: "(GMT-08:00) Pacific Time (US & Canada)", value: "GMT-08:00" },
  { label: "(GMT-07:00) Mountain Time (US & Canada)", value: "GMT-07:00" },
  { label: "(GMT-06:00) Central Time (US & Canada)", value: "GMT-06:00" },
  { label: "(GMT-05:00) Eastern Time (US & Canada)", value: "GMT-05:00" },
  { label: "(GMT-04:00) Atlantic Time (Canada)", value: "GMT-04:00" },
  { label: "(GMT-03:00) Buenos Aires, Georgetown", value: "GMT-03:00" },
  { label: "(GMT-02:00) Mid-Atlantic", value: "GMT-02:00" },
  { label: "(GMT-01:00) Azores, Cape Verde Is.", value: "GMT-01:00" },
  { label: "(GMT+00:00) London, Dublin, Lisbon", value: "GMT+00:00" },
  { label: "(GMT+01:00) Berlin, Madrid, Paris, Rome", value: "GMT+01:00" },
  { label: "(GMT+02:00) Cairo, Helsinki, Kyiv", value: "GMT+02:00" },
  { label: "(GMT+03:00) Moscow, Baghdad, Kuwait", value: "GMT+03:00" },
  { label: "(GMT+04:00) Abu Dhabi, Muscat, Baku", value: "GMT+04:00" },
  { label: "(GMT+05:00) Karachi, Tashkent", value: "GMT+05:00" },
  { label: "(GMT+05:30) Mumbai, Kolkata, New Delhi", value: "GMT+05:30" },
  { label: "(GMT+06:00) Dhaka, Almaty", value: "GMT+06:00" },
  { label: "(GMT+07:00) Bangkok, Hanoi, Jakarta", value: "GMT+07:00" },
  { label: "(GMT+08:00) Beijing, Singapore, Hong Kong", value: "GMT+08:00" },
  { label: "(GMT+09:00) Tokyo, Seoul, Osaka", value: "GMT+09:00" },
  { label: "(GMT+10:00) Sydney, Melbourne, Guam", value: "GMT+10:00" },
  { label: "(GMT+11:00) Magadan, Solomon Is.", value: "GMT+11:00" },
  { label: "(GMT+12:00) Auckland, Wellington, Fiji", value: "GMT+12:00" },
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

// ─── Helpers ─────────────────────────────────────────────────────────────────

const emptyDefaults: LCMSLabFormValues = {
  businessName: "",
  friendlyName: "",
  timezone: "",
  barcodeLength: "",
  aliasQuickBooks: "",
  billingStatus: "",
  groupId: "",
};

const formId = "add-edit-lcms-lab-form";

// ─── Component ───────────────────────────────────────────────────────────────

export default function AddEditLCMSLabDrawer({
  isOpen,
  onClose,
  defaultValues,
  mode,
}: Props) {
  const router = useRouter();
  const {
    control,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<LCMSLabFormValues>({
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

  const onSubmit = (data: LCMSLabFormValues) => {
    console.log("Submitted:", data);
    // After saving, navigate to the lab details page so the user can fill
    // out billing/shipping/contacts/etc. We use a slug derived from the
    // business name for now since this drawer doesn't yet have a real id.
    const labId =
      (defaultValues as { id?: string } | undefined)?.id ??
      data.businessName
        .toLowerCase()
        .trim()
        .replace(/\s+/g, "-")
        .replace(/[^a-z0-9-]/g, "");
    handleClose();
    if (labId) {
      router.push(`/manage-lcms-confirmation/${labId}`);
    }
  };

  return (
    <SlideDialog
      isOpen={isOpen}
      onClose={handleClose}
      title={mode === "add" ? "Add LCMS Labs" : "Edit LCMS Lab"}
      width="max-w-2xl"
      footerActions={
        <>
          <Button type="button" variant="outline" onClick={handleClose}>
            Cancel
          </Button>
          <Button type="button" onClick={handleSubmit(onSubmit)}>
            {mode === "add" ? "Save & Next" : "Update"}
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
          name="businessName"
          rules={{ required: "Business Name is required" }}
          render={({ field }) => (
            <FormInput
              label="Business Name"
              required
              placeholder="Business Name"
              error={errors.businessName?.message}
              {...field}
            />
          )}
        />

        <Controller
          control={control}
          name="friendlyName"
          rules={{ required: "Friendly Name is required" }}
          render={({ field }) => (
            <FormInput
              label="Friendly Name"
              required
              placeholder="Friendly Name"
              error={errors.friendlyName?.message}
              {...field}
            />
          )}
        />

        <Controller
          control={control}
          name="timezone"
          rules={{ required: "Timezone is required" }}
          render={({ field }) => (
            <FormSelect
              label="TimeZone"
              required
              placeholder="Select"
              options={TIMEZONE_OPTIONS}
              value={field.value}
              onValueChange={field.onChange}
              error={errors.timezone?.message}
            />
          )}
        />

        <Controller
          control={control}
          name="barcodeLength"
          rules={{ required: "Barcode Length is required" }}
          render={({ field }) => (
            <FormInput
              label="Barcode Length"
              required
              placeholder="Barcode Length"
              error={errors.barcodeLength?.message}
              {...field}
            />
          )}
        />

        <Controller
          control={control}
          name="aliasQuickBooks"
          render={({ field }) => (
            <FormSelect
              label="Alias Quick Books"
              placeholder="Select"
              options={ALIAS_QUICKBOOKS_OPTIONS}
              value={field.value}
              onValueChange={field.onChange}
            />
          )}
        />

        <Controller
          control={control}
          name="billingStatus"
          render={({ field }) => (
            <FormSelect
              label="Billing Status"
              placeholder="Select"
              options={BILLING_STATUS_OPTIONS}
              value={field.value}
              onValueChange={field.onChange}
            />
          )}
        />

        <Controller
          control={control}
          name="groupId"
          render={({ field }) => (
            <FormInput label="Group ID" placeholder="Group ID" {...field} />
          )}
        />
      </form>
    </SlideDialog>
  );
}
