"use client";

import { cn } from "@/lib/utils";
import { Checkbox } from "@/components/ui/checkbox";

interface FormCheckboxProps {
  label?: string;
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
  disabled?: boolean;
  error?: string;
  className?: string;
}

export default function FormCheckbox({
  label,
  checked,
  onCheckedChange,
  disabled,
  error,
  className,
}: FormCheckboxProps) {
  return (
    <div className={cn("flex flex-col gap-1", className)}>
      <label
        className={cn(
          "flex items-center gap-2",
          disabled ? "cursor-not-allowed opacity-50" : "cursor-pointer"
        )}
      >
        <Checkbox
          checked={checked}
          onCheckedChange={onCheckedChange}
          disabled={disabled}
        />
        {label && (
          <span className="text-sm font-medium text-gray-700">{label}</span>
        )}
      </label>
      {error && <span className="text-xs text-red-500">{error}</span>}
    </div>
  );
}
