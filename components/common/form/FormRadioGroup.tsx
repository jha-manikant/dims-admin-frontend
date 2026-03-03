"use client";

import { cn } from "@/lib/utils";

interface Option {
  label: string;
  value: string;
}

interface FormRadioGroupProps {
  label?: string;
  options: Option[];
  value: string;
  onChange: (value: string) => void;
  disabled?: boolean;
  error?: string;
  inline?: boolean;
}

export default function FormRadioGroup({
  label,
  options,
  value,
  onChange,
  disabled,
  error,
  inline = true,
}: FormRadioGroupProps) {
  return (
    <div className="flex flex-col gap-1">
      {label && (
        <span className="text-sm font-medium text-gray-700">{label}</span>
      )}
      <div className={cn("flex gap-4", inline ? "flex-row items-center" : "flex-col")}>
        {options.map((opt) => (
          <label
            key={opt.value}
            className={cn(
              "flex items-center gap-2 text-sm cursor-pointer",
              disabled && "cursor-not-allowed opacity-50"
            )}
          >
            <input
              type="radio"
              value={opt.value}
              checked={value === opt.value}
              onChange={() => onChange(opt.value)}
              disabled={disabled}
              className="h-4 w-4 accent-dims-primary cursor-pointer"
            />
            <span className="text-gray-700">{opt.label}</span>
          </label>
        ))}
      </div>
      {error && <span className="text-xs text-red-500">{error}</span>}
    </div>
  );
}
