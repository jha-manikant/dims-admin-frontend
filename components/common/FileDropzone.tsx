"use client";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { UploadCloud, UploadIcon } from "lucide-react";
import { ReactNode, useRef, useState } from "react";

interface FileDropzoneProps {
  /** Native input `accept` attribute, e.g. ".csv,.xlsx". */
  accept?: string;
  multiple?: boolean;
  /** Receives the raw files chosen via click or drop. Validation is the caller's job. */
  onFiles: (files: File[]) => void;
  /** Primary line, e.g. "Drag and drop files here or". */
  title?: ReactNode;
  buttonLabel?: string;
  buttonVariant?: React.ComponentProps<typeof Button>["variant"];
  /** Secondary line below, e.g. "Supported formats: CSV, XLSX | Max file size: 5MB". */
  helperText?: ReactNode;
  disabled?: boolean;
  className?: string;
  layout?: "inline" | "stacked";
}

/**
 * Generic drag-and-drop file picker: a dashed drop area with a "Choose" button.
 * Purely presentational — it manages the drag-highlight state and opens the file
 * dialog, then hands the raw `File[]` to the caller, which owns all validation.
 */
export default function FileDropzone({
  accept,
  multiple = false,
  onFiles,
  title = "Drag and drop files here or",
  buttonLabel = "Choose Files",
  buttonVariant = "default",
  helperText,
  disabled = false,
  className,
  layout = "inline",
}: FileDropzoneProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const isStacked = layout === "stacked";

  const emit = (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return;
    onFiles(Array.from(fileList));
  };

  const fileInput = (
    <input
      ref={inputRef}
      type="file"
      accept={accept}
      multiple={multiple}
      className="hidden"
      onChange={(e) => {
        emit(e.target.files);
        // Allow re-selecting the same file after removal.
        e.target.value = "";
      }}
    />
  );

  const dropAreaProps = {
    onDragOver: (e: React.DragEvent) => {
      if (disabled) return;
      e.preventDefault();
      setIsDragging(true);
    },
    onDragLeave: (e: React.DragEvent) => {
      e.preventDefault();
      setIsDragging(false);
    },
    onDrop: (e: React.DragEvent) => {
      if (disabled) return;
      e.preventDefault();
      setIsDragging(false);
      emit(e.dataTransfer.files);
    },
  };

  const dropAreaClasses = cn(
    "rounded-lg border-2 border-dashed bg-gray-50 px-6 transition-colors",
    isDragging ? "border-dims-primary bg-dims-primary-tint" : "border-gray-300",
    disabled && "opacity-60"
  );

  if (isStacked) {
    return (
      <div className={className}>
        <div {...dropAreaProps} className={cn(dropAreaClasses, "py-6")}>
          <div className="flex flex-col items-center justify-center gap-2 text-center">
            <UploadCloud
              className="h-8 w-8 text-dims-primary"
              strokeWidth={1.5}
            />
            <span className="text-base font-medium text-dims-text-dark">
              {title}
            </span>
            <span className="text-sm text-gray-400">or</span>
            <Button
              type="button"
              variant={buttonVariant}
              disabled={disabled}
              onClick={() => inputRef.current?.click()}
            >
              {buttonLabel}
            </Button>
          </div>
        </div>

        {helperText && (
          <div className="mt-2 text-sm text-gray-400">{helperText}</div>
        )}

        {fileInput}
      </div>
    );
  }

  return (
    <div {...dropAreaProps} className={cn(dropAreaClasses, "py-8", className)}>
      <div className="flex flex-wrap items-center justify-center gap-4">
        <UploadIcon className="h-6 w-6 text-dims-primary" />
        <span className="text-base font-medium text-dims-text-dark">
          {title}
        </span>
        <Button
          type="button"
          variant={buttonVariant}
          disabled={disabled}
          onClick={() => inputRef.current?.click()}
        >
          {buttonLabel}
        </Button>
      </div>

      {helperText && (
        <div className="mt-3 text-center text-sm text-gray-400">
          {helperText}
        </div>
      )}

      {fileInput}
    </div>
  );
}
