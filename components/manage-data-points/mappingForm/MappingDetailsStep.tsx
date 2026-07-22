"use client";

import FormInput from "@/components/common/form/FormInput";
import FormComboBox from "@/components/common/form/FormComboBox";
import {
  useDocketSelect,
  withSelectedFallback,
} from "@/lib/dims/useCaseManagementLookups";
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
    watch,
    formState: { errors },
  } = useFormContext<MappingFormValues>();

  const docket = useDocketSelect();
  // Keep an already-saved docket visible even if it isn't in the live list.
  const docketOptions = withSelectedFallback(
    docket.options,
    watch("docketType"),
    watch("docketName")
  );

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
          // Searchable: the docket list is long (30+ courts and modules).
          <FormComboBox
            label="Docket"
            required
            value={field.value}
            onValueChange={(value) => {
              field.onChange(value);
              // `docketType` stores the docket id; keep its name alongside for
              // display in the Mapping List.
              setValue(
                "docketName",
                docketOptions.find((o) => o.value === value)?.label ?? ""
              );
            }}
            options={docketOptions}
            placeholder={docket.placeholder}
            searchPlaceholder="Search dockets…"
            emptyMessage="No dockets match your search"
            // In view mode the field is always disabled; otherwise it's only
            // disabled while the docket list is unavailable.
            disabled={disabled || docket.disabled}
            error={errors.docketType?.message ?? (disabled ? undefined : docket.error)}
          />
        )}
      />
    </div>
  );
}
