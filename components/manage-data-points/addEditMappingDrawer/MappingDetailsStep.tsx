"use client";

import FormInput from "@/components/common/form/FormInput";
import FormSelect from "@/components/common/form/FormSelect";
import { DOCKET_OPTIONS, resolveDocketName } from "@/lib/dims/dockets";
import { MappingFormValues } from "@/lib/dims/mappings";
import { Controller, useFormContext } from "react-hook-form";

interface MappingDetailsStepProps {
  disabled?: boolean;
}

/** Step 1: the docket (same selector as Data Transfer Template) + mapping name. */
export default function MappingDetailsStep({
  disabled,
}: MappingDetailsStepProps) {
  const {
    control,
    setValue,
    formState: { errors },
  } = useFormContext<MappingFormValues>();

  return (
    <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
      <Controller
        control={control}
        name="mappingName"
        rules={{ required: "Mapping Name is required" }}
        render={({ field }) => (
          <FormInput
            label="Mapping Name"
            required
            placeholder="Enter mapping name"
            disabled={disabled}
            error={errors.mappingName?.message}
            {...field}
          />
        )}
      />

      <Controller
        control={control}
        name="docketType"
        rules={{ required: "Docket is required" }}
        render={({ field }) => (
          <FormSelect
            label="Docket"
            required
            value={field.value}
            onValueChange={(value) => {
              field.onChange(value);
              setValue("docketName", resolveDocketName(value));
            }}
            options={DOCKET_OPTIONS}
            placeholder="Select docket"
            disabled={disabled}
            error={errors.docketType?.message}
          />
        )}
      />
    </div>
  );
}
