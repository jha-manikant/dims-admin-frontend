import React from "react";
import { Typography } from "@/components/ui/typography";
import { cn } from "@/lib/utils";
import { DatePicker, DatePickerProps } from "@/components/ui/date-picker";

interface FormDateInputProps
  extends Omit<DatePickerProps, "value" | "onChange"> {
  label?: string;
  required?: boolean;
  value?: Date | string;
  onChange?: (date: Date | undefined) => void;
  containerClassName?: string;
  error?: string;
}

const FormDateInput = React.forwardRef<HTMLDivElement, FormDateInputProps>(
  (
    {
      label,
      required = false,
      value,
      onChange,
      containerClassName,
      error,
      ...datePickerProps
    },
    ref
  ) => {
    return (
      <div className={cn("flex flex-col gap-2", containerClassName)} ref={ref}>
        {label && (
          <Typography size="sm" weight="normal" color="default">
            {label}
            {required && <span className="text-dims-red">*</span>}
          </Typography>
        )}
        <DatePicker value={value} onChange={onChange} {...datePickerProps} />
        {error && (
          <Typography
            size="xs"
            weight="normal"
            color="default"
            className="text-red-500"
          >
            {error}
          </Typography>
        )}
      </div>
    );
  }
);

FormDateInput.displayName = "FormDateInput";

export default FormDateInput;
