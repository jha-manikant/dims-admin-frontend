"use client";

import FormInput from "@/components/common/form/FormInput";
import FormSelect from "@/components/common/form/FormSelect";
import { SlideDialog } from "@/components/common/SideDialog";
import { Switch } from "@/components/ui/switch";
import { Button } from "@/components/ui/button";
import { useEffect } from "react";
import { Controller, useForm, useWatch } from "react-hook-form";

export type UserRole = "Admin" | "Staff";

export interface UserFormValues {
  firstName: string;
  lastName: string;
  email: string;
  phone?: string;
  role: UserRole;
  isActive: boolean;
  address?: string;
  postalCode?: string;
  city?: string;
  state?: string;
  password: string;
  confirmPassword: string;
}

interface Props {
  isOpen: boolean;
  onClose: () => void;
  defaultValues?: Partial<UserFormValues>;
  mode: "add" | "edit";
}

const roleOptions = [
  { label: "Admin", value: "Admin" },
  { label: "Staff", value: "Staff" },
];

const emptyDefaults: UserFormValues = {
  firstName: "",
  lastName: "",
  email: "",
  phone: "",
  role: "Staff",
  isActive: true,
  address: "",
  postalCode: "",
  city: "",
  state: "",
  password: "",
  confirmPassword: "",
};

export default function AddEditUserDrawer({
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
  } = useForm<UserFormValues>({
    defaultValues: emptyDefaults,
  });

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

  const onSubmit = (data: UserFormValues) => {
    console.log("Submitted:", data);
    handleClose();
  };

  const password = useWatch({ control, name: "password" });

  const formId = "add-edit-user-form";

  return (
    <SlideDialog
      isOpen={isOpen}
      onClose={handleClose}
      title={mode === "add" ? "Add User" : "Edit User"}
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
        className="flex flex-col gap-4"
      >
        <div className="grid grid-cols-2 gap-x-4 gap-y-4">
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

          <Controller
            control={control}
            name="email"
            rules={{ required: "Email is required" }}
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
            render={({ field }) => <FormInput label="Phone" {...field} />}
          />

          <Controller
            control={control}
            name="role"
            rules={{ required: "Role is required" }}
            render={({ field }) => (
              <FormSelect
                label="Role"
                required
                options={roleOptions}
                value={field.value}
                onValueChange={field.onChange}
                error={errors.role?.message}
              />
            )}
          />

          <Controller
            control={control}
            name="address"
            render={({ field }) => <FormInput label="Address" {...field} />}
          />

          <Controller
            control={control}
            name="city"
            render={({ field }) => <FormInput label="City" {...field} />}
          />

          <Controller
            control={control}
            name="state"
            render={({ field }) => <FormInput label="State" {...field} />}
          />

          <Controller
            control={control}
            name="postalCode"
            render={({ field }) => <FormInput label="Postal Code" {...field} />}
          />

          <Controller
            control={control}
            name="password"
            rules={{
              required: mode === "add" ? "Password is required" : false,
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
              required: mode === "add" ? "Please confirm your password" : false,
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
        </div>

        <Controller
          control={control}
          name="isActive"
          render={({ field }) => (
            <div className="flex items-center gap-3 pt-1">
              <span className="text-sm font-medium text-gray-700">Status</span>
              <Switch checked={field.value} onCheckedChange={field.onChange} />
              <span className="text-sm text-gray-500">
                {field.value ? "Active" : "Inactive"}
              </span>
            </div>
          )}
        />
      </form>
    </SlideDialog>
  );
}
