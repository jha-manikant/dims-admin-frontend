"use client";

import { Button } from "@/components/ui/button";
import { Popover } from "@/components/ui/popover";
import { cn } from "@/lib/utils";

export interface StatusFilterOption {
  label: string;
  value: string;
}

interface StatusFilterButtonProps {
  options: StatusFilterOption[];
  value: string;
  onChange: (value: string) => void;
  label?: string;
  className?: string;
}

/**
 * A simple status filter dropdown button. Used on tabs that have an
 * Active/Inactive/All filter (e.g. Assays, Panels, Panel Pricing).
 */
export default function StatusFilterButton({
  options,
  value,
  onChange,
  label = "Status Filter",
  className,
}: StatusFilterButtonProps) {
  return (
    <Popover
      align="right"
      contentClassName="min-w-[160px] rounded-md border border-gray-200 bg-white shadow-lg py-1"
      trigger={
        <Button variant="default" className={cn(className)}>
          {label}
        </Button>
      }
    >
      <div className="flex flex-col">
        {options.map((opt) => (
          <button
            key={opt.value}
            type="button"
            onClick={() => onChange(opt.value)}
            className={cn(
              "px-4 py-2 text-left text-sm hover:bg-gray-50 cursor-pointer",
              value === opt.value && "bg-dims-primary-tint text-dims-primary"
            )}
          >
            {opt.label}
          </button>
        ))}
      </div>
    </Popover>
  );
}
