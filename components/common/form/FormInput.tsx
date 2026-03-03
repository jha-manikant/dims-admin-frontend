"use client";

import { cn } from "@/lib/utils";

interface FormInputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  required?: boolean;
}

export default function FormInput({
  label,
  error,
  required,
  className,
  disabled,
  ...props
}: FormInputProps) {
  return (
    <div className={cn("flex flex-col gap-1", disabled && "opacity-60")}>
      {label && (
        <label className="text-sm font-medium text-gray-700">
          {label}
          {required && <span className="text-red-500 ml-1">*</span>}
        </label>
      )}

      <input
        disabled={disabled}
        className={cn(
          "h-10 px-3 rounded-md border text-sm outline-none transition",
          error
            ? "border-red-500 focus:ring-1 focus:ring-red-500"
            : "border-gray-300 focus:border-dims-primary focus:ring-1 focus:ring-dims-primary",
          disabled && "cursor-not-allowed bg-gray-50",
          className
        )}
        {...props}
      />

      {error && <span className="text-xs text-red-500">{error}</span>}
    </div>
  );
}
