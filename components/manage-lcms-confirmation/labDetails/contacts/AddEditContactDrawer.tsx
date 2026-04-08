"use client";

import FormInput from "@/components/common/form/FormInput";
import FormSelect from "@/components/common/form/FormSelect";
import FormTextarea from "@/components/common/form/FormTextarea";
import { SlideDialog } from "@/components/common/SideDialog";
import { Button } from "@/components/ui/button";
import { useEffect } from "react";
import { Controller, useForm } from "react-hook-form";
import { CONTACT_TYPE_OPTIONS } from "../sharedOptions";
import type { Contact } from "./contactsUtils";

interface Props {
  isOpen: boolean;
  onClose: () => void;
  defaultValues?: Partial<Contact>;
  mode: "add" | "edit";
}

const emptyDefaults: Omit<Contact, "id"> = {
  firstName: "",
  lastName: "",
  telephoneNumber: "",
  email: "",
  contactType: "",
  notes: "",
};

const formId = "add-edit-contact-form";

export default function AddEditContactDrawer({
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
  } = useForm<Omit<Contact, "id">>({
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

  const onSubmit = (data: Omit<Contact, "id">) => {
    console.log("Submitted contact:", data);
    handleClose();
  };

  return (
    <SlideDialog
      isOpen={isOpen}
      onClose={handleClose}
      title={mode === "add" ? "Add Contacts" : "Edit Contact"}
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
        className="flex flex-col gap-4"
      >
        <div className="grid grid-cols-2 gap-x-6 gap-y-4">
          <Controller
            control={control}
            name="firstName"
            rules={{ required: "First Name is required" }}
            render={({ field }) => (
              <FormInput
                label="First Name"
                required
                placeholder="First Name"
                error={errors.firstName?.message}
                {...field}
              />
            )}
          />

          <Controller
            control={control}
            name="lastName"
            rules={{ required: "Last Name is required" }}
            render={({ field }) => (
              <FormInput
                label="Last Name"
                required
                placeholder="Last Name"
                error={errors.lastName?.message}
                {...field}
              />
            )}
          />
        </div>

        <div className="grid grid-cols-3 gap-x-6 gap-y-4">
          <Controller
            control={control}
            name="telephoneNumber"
            rules={{ required: "Telephone Number is required" }}
            render={({ field }) => (
              <FormInput
                label="Telephone Number"
                required
                placeholder="Telephone Number"
                error={errors.telephoneNumber?.message}
                {...field}
              />
            )}
          />

          <Controller
            control={control}
            name="email"
            rules={{ required: "Email Id is required" }}
            render={({ field }) => (
              <FormInput
                label="Email Id"
                required
                placeholder="Email Id"
                error={errors.email?.message}
                {...field}
              />
            )}
          />

          <Controller
            control={control}
            name="contactType"
            rules={{ required: "Contact Type is required" }}
            render={({ field }) => (
              <FormSelect
                label="Contact Type"
                required
                placeholder="Contact Type"
                options={CONTACT_TYPE_OPTIONS}
                value={field.value}
                onValueChange={field.onChange}
                error={errors.contactType?.message}
              />
            )}
          />
        </div>

        <Controller
          control={control}
          name="notes"
          render={({ field }) => (
            <FormTextarea
              label="Notes"
              placeholder="Your text here..."
              rows={6}
              {...field}
            />
          )}
        />
      </form>
    </SlideDialog>
  );
}
