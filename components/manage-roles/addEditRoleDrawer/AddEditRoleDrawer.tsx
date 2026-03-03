"use client";

import { useForm, Controller } from "react-hook-form";
import { SlideDialog } from "@/components/common/SideDialog";
import { Button } from "@/components/ui/button";
import FormInput from "@/components/common/form/FormInput";
import { ManageRole } from "@/components/manage-roles/manageRolesUtils";

interface AddEditRoleDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  mode: "add" | "edit";
  defaultValues?: ManageRole;
}

interface RoleFormValues {
  roleName: string;
}

const FORM_ID = "add-edit-role-form";

export default function AddEditRoleDrawer({
  isOpen,
  onClose,
  mode,
  defaultValues,
}: AddEditRoleDrawerProps) {
  const {
    control,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<RoleFormValues>({
    defaultValues: {
      roleName: defaultValues?.role ?? "",
    },
  });

  const handleClose = () => {
    reset();
    onClose();
  };

  const onSubmit = (data: RoleFormValues) => {
    console.log("Role form submitted:", data);
    handleClose();
  };

  return (
    <SlideDialog
      isOpen={isOpen}
      onClose={handleClose}
      title={mode === "add" ? "Add Role" : "Edit Role"}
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
          name="roleName"
          control={control}
          rules={{ required: "Role Name is required" }}
          render={({ field }) => (
            <FormInput
              {...field}
              label="Role Name"
              required
              placeholder="Role Name"
              error={errors.roleName?.message}
            />
          )}
        />
      </form>
    </SlideDialog>
  );
}
