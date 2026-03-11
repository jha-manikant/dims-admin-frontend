"use client";

import { cn } from "@/lib/utils";
import { Switch } from "@/components/ui/switch";

interface FormToggleProps {
  label: string;
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
  statusText?: { on: string; off: string };
  disabled?: boolean;
  className?: string;
}

export default function FormToggle({
  label,
  checked,
  onCheckedChange,
  statusText = { on: "Active", off: "Inactive" },
  disabled,
  className,
}: FormToggleProps) {
  return (
    <div className={cn("flex flex-col gap-1.5", className)}>
      <span className="text-sm font-medium text-gray-700">{label}</span>
      <div className="flex items-center gap-2">
        <Switch
          checked={checked}
          onCheckedChange={onCheckedChange}
          disabled={disabled}
        />
        <span
          className={cn(
            "text-xs font-medium",
            checked ? "text-dims-primary" : "text-gray-400"
          )}
        >
          {checked ? statusText.on : statusText.off}
        </span>
      </div>
    </div>
  );
}
