"use client";

import { cn } from "@/lib/utils";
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
  return (
    <div className="flex flex-col gap-1">
      {label && (
        <label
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
        // Empty string → undefined so the placeholder is shown when nothing is selected
        value={value || undefined}
        onValueChange={onValueChange}
        disabled={disabled}
      >
        <SelectTrigger
          className={cn(
            // Override ring thickness + offset to match FormInput
            "focus:ring-1 focus:ring-offset-0",
            error
              ? "border-red-500 focus:ring-red-500 focus:border-red-500"
              : "border-gray-300",
            disabled && "bg-gray-50",
            triggerClassName
          )}
        >
          <SelectValue placeholder={placeholder} />
        </SelectTrigger>

        <SelectContent>
          {options
            // Radix SelectItem does not accept value="" — empty-value options
            // are skipped because the placeholder already covers "nothing selected"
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
