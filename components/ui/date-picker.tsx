"use client";

import * as React from "react";
import { Calendar as CalendarIcon } from "lucide-react";
import { Popover } from "@/components/ui/popover";
import { cn } from "@/lib/utils";
import { Input } from "./input";
import { Calendar, CalendarProps } from "./calendar";

export interface DatePickerProps
  extends Omit<CalendarProps, "value" | "onChange"> {
  value?: Date | string;
  onChange?: (date: Date | undefined) => void;
  placeholder?: string;
  className?: string;
  inputClassName?: string;
  triggerClassName?: string;
  disabled?: boolean;
  formatDate?: (date: Date) => string;
}

const defaultFormatDate = (date: Date): string => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${month}/${day}/${year}`;
};

export const DatePicker = React.forwardRef<HTMLDivElement, DatePickerProps>(
  (
    {
      value,
      onChange,
      placeholder = "Select date",
      className,
      inputClassName,
      triggerClassName,
      disabled = false,
      formatDate = defaultFormatDate,
      minDate,
      maxDate,
      ...calendarProps
    },
    ref
  ) => {
    const [open, setOpen] = React.useState(false);
    const [internalValue, setInternalValue] = React.useState<Date | undefined>(
      undefined
    );

    // Convert string value to Date if needed
    const dateValue = React.useMemo(() => {
      if (!value) return undefined;
      if (value instanceof Date) return value;
      if (typeof value === "string") {
        const parsed = new Date(value);
        return isNaN(parsed.getTime()) ? undefined : parsed;
      }
      return undefined;
    }, [value]);

    React.useEffect(() => {
      setInternalValue(dateValue);
    }, [dateValue]);

    const displayValue = dateValue ? formatDate(dateValue) : "";

    const handleDateChange = (date: Date | undefined) => {
      setInternalValue(date);
      onChange?.(date);
      setOpen(false);
    };

    const handleInputClick = () => {
      if (!disabled) {
        setOpen(true);
      }
    };

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      // Prevent manual input changes - only allow calendar selection
      e.preventDefault();
    };

    return (
      <Popover
        open={open}
        onOpenChange={setOpen}
        trigger={
          <div className="relative w-full">
            <div
              className={cn(
                "flex items-center gap-2 w-full h-10 rounded-md border border-gray-300 bg-transparent px-3 cursor-pointer hover:border-dims-primary transition-colors",
                triggerClassName
              )}
            >
              <CalendarIcon
                className="h-3.5 w-3.5 text-primary flex-shrink-0"
                strokeWidth={2.5}
              />
              <Input
                type="text"
                value={displayValue}
                placeholder={placeholder}
                onClick={handleInputClick}
                onChange={handleInputChange}
                readOnly
                disabled={disabled}
                className={cn(
                  "flex-1 h-auto border-none bg-transparent p-0 text-dims-text-dark placeholder:text-gray focus:border-none focus:ring-0 focus-visible:ring-0 focus-visible:ring-offset-0 cursor-pointer",
                  inputClassName
                )}
              />
            </div>
          </div>
        }
        align="left"
        side="bottom"
        className={className}
        contentClassName="w-auto"
      >
        <div data-date-picker-popover="true">
          <Calendar
            value={dateValue || internalValue}
            onChange={handleDateChange}
            minDate={minDate}
            maxDate={maxDate}
            {...calendarProps}
          />
        </div>
      </Popover>
    );
  }
);

DatePicker.displayName = "DatePicker";
