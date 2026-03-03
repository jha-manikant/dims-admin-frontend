"use client";

import { cn } from "@/lib/utils";
import { UploadIcon, XIcon } from "lucide-react";
import { useRef } from "react";

interface FormFileUploadProps {
  label: string;
  accept?: string;
  error?: string;
  required?: boolean;
  value?: File | null;
  onChange: (file: File | null) => void;
  className?: string;
}

export default function FormFileUpload({
  label,
  accept = "image/*",
  error,
  required,
  value,
  onChange,
  className,
}: FormFileUploadProps) {
  const inputRef = useRef<HTMLInputElement>(null);

  return (
    <div className="flex flex-col gap-1">
      <label className="text-sm font-medium text-gray-700">
        {label}
        {required && <span className="text-red-500 ml-1">*</span>}
      </label>

      <div
        className={cn(
          "h-10 rounded-md border text-sm flex items-center transition overflow-hidden",
          error
            ? "border-red-500"
            : "border-gray-300 focus-within:border-dims-primary focus-within:ring-1 focus-within:ring-dims-primary",
          className
        )}
      >
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          className="flex items-center gap-2 px-3 h-full flex-1 text-left hover:bg-gray-50 transition"
        >
          <UploadIcon size={14} className="shrink-0 text-gray-400" />
          <span
            className={cn(
              "truncate text-sm",
              value ? "text-gray-900" : "text-gray-400"
            )}
          >
            {value ? value.name : "Choose file…"}
          </span>
        </button>

        {value && (
          <button
            type="button"
            onClick={() => {
              onChange(null);
              if (inputRef.current) inputRef.current.value = "";
            }}
            className="px-2 h-full flex items-center text-gray-400 hover:text-gray-700 border-l"
            aria-label="Remove file"
          >
            <XIcon size={14} />
          </button>
        )}
      </div>

      <input
        ref={inputRef}
        type="file"
        accept={accept}
        className="hidden"
        onChange={(e) => onChange(e.target.files?.[0] ?? null)}
      />

      {error && <span className="text-xs text-red-500">{error}</span>}
    </div>
  );
}
