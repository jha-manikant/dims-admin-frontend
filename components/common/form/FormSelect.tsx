"use client";

import { cn } from "@/lib/utils";
import { useCallback, useId, useState } from "react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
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
  const selectedLabel = options.find((opt) => opt.value === value)?.label;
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

      {/*
        `value` must ALWAYS be a string — never `undefined`. Passing `undefined`
        makes Radix's Select uncontrolled, and when a value later arrives (e.g. a
        form populated from an API) it flips uncontrolled → controlled, on which
        Radix's `useControllableState` emits `onValueChange("")` carrying its
        stale internal state. That silently wipes the value that was just loaded,
        so async-populated selects would render as empty/"required".
        An empty string keeps it controlled and shows the placeholder.
      */}
      <Select
        key={resetKey}
        value={value ?? ""}
        onValueChange={(next) => {
          // Radix emits "" spuriously when the current value has no mounted
          // SelectItem — which is always the case for a programmatically-set
          // value, since SelectContent only mounts while the menu is open.
          // Left unguarded it wipes values loaded from the API. A genuine clear
          // goes through `handleClear` below, and no real option can be "",
          // so dropping empty emissions here is safe.
          if (next === "") return;
          onValueChange(next);
        }}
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
          {/*
            Render the label ourselves instead of using <SelectValue>. Radix
            derives that text from the selected SelectItem, but items only mount
            while the menu is open — so a value restored from the API would show
            the placeholder until the user opened the dropdown. (Passing children
            to <SelectValue> is not an option: Radix uses that node as a portal
            container, so it must stay a leaf.) `SelectContent` is
            position="popper", so nothing depends on the value node.
          */}
          {selectedLabel ?? placeholder}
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
