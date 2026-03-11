"use client";

import { cn } from "@/lib/utils";
import { useCallback, useId, useState } from "react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface Option {
  label: string;
  value: string;
}

interface FormSelectProps {
  label?: string;
  options: Option[];
  value?: string;
  onValueChange: (value: string) => void;
  error?: string;
  required?: boolean;
  placeholder?: string;
  disabled?: boolean;
  triggerClassName?: string;
}

export default function FormSelect({
  label,
  options,
  value,
  onValueChange,
  error,
  required,
  placeholder = "Select",
  disabled,
  triggerClassName,
}: FormSelectProps) {
  const id = useId();
  // Radix Select doesn't support clearing (setting value to "" or undefined)
  // once a value has been chosen. We force a remount by changing the key.
  const [resetKey, setResetKey] = useState(0);

  const handleClear = useCallback(() => {
    onValueChange("");
    setResetKey((k) => k + 1);
  }, [onValueChange]);

  return (
    <div className="flex flex-col gap-1">
      {label && (
        <label
          htmlFor={id}
          className={cn(
            "text-sm font-medium",
            disabled ? "text-gray-400" : "text-gray-700"
          )}
        >
          {label}
          {required && <span className="text-red-500 ml-1">*</span>}
        </label>
      )}

      <Select
        key={resetKey}
        value={value || undefined}
        onValueChange={onValueChange}
        disabled={disabled}
      >
        <SelectTrigger
          className={cn(
            error
              ? "border-red-500 data-[state=open]:border-red-500 data-[state=open]:ring-red-500"
              : "border-gray-300",
            disabled && "bg-gray-50",
            triggerClassName
          )}
          onClear={value ? handleClear : undefined}
        >
          <SelectValue placeholder={placeholder} />
        </SelectTrigger>

        <SelectContent>
          {options
            .filter((opt) => opt.value !== "")
            .map((opt) => (
              <SelectItem key={opt.value} value={opt.value}>
                {opt.label}
              </SelectItem>
            ))}
        </SelectContent>
      </Select>

      {error && <span className="text-xs text-red-500">{error}</span>}
    </div>
  );
}
