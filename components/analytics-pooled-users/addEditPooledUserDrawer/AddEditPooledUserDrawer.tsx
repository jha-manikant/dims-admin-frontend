"use client";

import { useForm, Controller } from "react-hook-form";
import { SlideDialog } from "@/components/common/SideDialog";
import { Button } from "@/components/ui/button";
import FormInput from "@/components/common/form/FormInput";
import FormSelect from "@/components/common/form/FormSelect";
import { PooledUser, LICENSE_CODE_OPTIONS } from "@/components/analytics-pooled-users/analyticsPooledUsersUtils";

interface AddEditPooledUserDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  mode: "add" | "edit";
  defaultValues?: PooledUser;
}

interface PooledUserFormValues {
  licenseCode: string;
  userName: string;
}

const FORM_ID = "add-edit-pooled-user-form";

const LICENSE_FORM_OPTIONS = LICENSE_CODE_OPTIONS.filter(
  (opt) => opt.value !== "all"
);

export default function AddEditPooledUserDrawer({
  isOpen,
  onClose,
  mode,
  defaultValues,
}: AddEditPooledUserDrawerProps) {
  const {
    control,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<PooledUserFormValues>({
    defaultValues: {
      licenseCode: defaultValues?.licenseCode ?? "",
      userName: defaultValues?.userName ?? "",
    },
  });

  const handleClose = () => {
    reset();
    onClose();
  };

  const onSubmit = (data: PooledUserFormValues) => {
    console.log("Pooled user form submitted:", data);
    handleClose();
  };

  return (
    <SlideDialog
      isOpen={isOpen}
      onClose={handleClose}
      title={mode === "add" ? "Add Pooled User" : "Edit Pooled User"}
      width="max-w-md"
      footerActions={
        <>
          <Button variant="outline" type="button" onClick={handleClose}>
            Cancel
          </Button>
          <Button variant="default" type="submit" form={FORM_ID}>
            {mode === "add" ? "Save" : "Update"}
          </Button>
        </>
      }
    >
      <form id={FORM_ID} onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-5">
        <Controller
          name="licenseCode"
          control={control}
          rules={{ required: "Analytics License Code is required" }}
          render={({ field }) => (
            <FormSelect
              label="Analytics License Code"
              required
              options={LICENSE_FORM_OPTIONS}
              value={field.value}
              onValueChange={field.onChange}
              placeholder="Select License Code"
              error={errors.licenseCode?.message}
            />
          )}
        />

        <Controller
          name="userName"
          control={control}
          rules={{ required: "Analytics User Name is required" }}
          render={({ field }) => (
            <FormInput
              {...field}
              label="Analytics User Name"
              required
              placeholder="e.g., qs-co-001"
              error={errors.userName?.message}
            />
          )}
        />
      </form>
    </SlideDialog>
  );
}
