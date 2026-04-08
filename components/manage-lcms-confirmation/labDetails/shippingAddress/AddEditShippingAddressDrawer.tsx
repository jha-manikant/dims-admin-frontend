"use client";

import FormInput from "@/components/common/form/FormInput";
import FormSelect from "@/components/common/form/FormSelect";
import { SlideDialog } from "@/components/common/SideDialog";
import { Button } from "@/components/ui/button";
import { useEffect } from "react";
import { Controller, useForm } from "react-hook-form";
import { COUNTY_OPTIONS, STATE_OPTIONS } from "../sharedOptions";
import type { ShippingAddress } from "./shippingAddressUtils";

interface Props {
  isOpen: boolean;
  onClose: () => void;
  defaultValues?: Partial<ShippingAddress>;
  mode: "add" | "edit";
}

const emptyDefaults: Omit<ShippingAddress, "id"> = {
  shippingName: "",
  email: "",
  telephoneNumber: "",
  address1: "",
  address2: "",
  city: "",
  state: "",
  county: "",
  zipCode: "",
};

const formId = "add-edit-shipping-address-form";

export default function AddEditShippingAddressDrawer({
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
  } = useForm<Omit<ShippingAddress, "id">>({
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

  const onSubmit = (data: Omit<ShippingAddress, "id">) => {
    console.log("Submitted shipping address:", data);
    handleClose();
  };

  return (
    <SlideDialog
      isOpen={isOpen}
      onClose={handleClose}
      title={mode === "add" ? "Add Shipping Address" : "Edit Shipping Address"}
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
        className="grid grid-cols-2 gap-x-6 gap-y-4"
      >
        <Controller
          control={control}
          name="shippingName"
          rules={{ required: "Shipping Name is required" }}
          render={({ field }) => (
            <FormInput
              label="Shipping Name"
              required
              placeholder="Shipping Name"
              error={errors.shippingName?.message}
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
          name="address1"
          rules={{ required: "Address1 is required" }}
          render={({ field }) => (
            <FormInput
              label="Address1"
              required
              placeholder="Address1"
              error={errors.address1?.message}
              {...field}
            />
          )}
        />

        <Controller
          control={control}
          name="address2"
          render={({ field }) => (
            <FormInput label="Address2" placeholder="Address2" {...field} />
          )}
        />

        <Controller
          control={control}
          name="city"
          rules={{ required: "City is required" }}
          render={({ field }) => (
            <FormInput
              label="City"
              required
              placeholder="City"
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
              placeholder="Select"
              options={STATE_OPTIONS}
              value={field.value}
              onValueChange={field.onChange}
              error={errors.state?.message}
            />
          )}
        />

        <Controller
          control={control}
          name="county"
          rules={{ required: "County is required" }}
          render={({ field }) => (
            <FormSelect
              label="County"
              required
              placeholder="Select County"
              options={COUNTY_OPTIONS}
              value={field.value}
              onValueChange={field.onChange}
              error={errors.county?.message}
            />
          )}
        />

        <Controller
          control={control}
          name="zipCode"
          rules={{ required: "Zip Code is required" }}
          render={({ field }) => (
            <FormInput
              label="Zip Code"
              required
              placeholder="Zip Code"
              error={errors.zipCode?.message}
              {...field}
            />
          )}
        />
      </form>
    </SlideDialog>
  );
}
