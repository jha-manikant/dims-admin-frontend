"use client";

import { cn } from "@/lib/utils";
import { ChevronDown } from "lucide-react";
import { ReactNode, useState } from "react";

interface CollapsibleSectionProps {
  title: ReactNode;
  defaultOpen?: boolean;
  /** Optional content rendered on the right of the header (e.g. a count chip). */
  headerRight?: ReactNode;
  children: ReactNode;
  className?: string;
  bodyClassName?: string;
}

/**
 * Generic accordion section: a clickable header that expands/collapses its body,
 * with a chevron that rotates to reflect the open state. Self-managed; pass
 * `defaultOpen` to control the initial state.
 */
export function CollapsibleSection({
  title,
  defaultOpen = false,
  headerRight,
  children,
  className,
  bodyClassName,
}: CollapsibleSectionProps) {
  const [open, setOpen] = useState(defaultOpen);

  return (
    <div
      className={cn(
        "overflow-hidden rounded-lg border border-gray-300 bg-white",
        className
      )}
    >
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        className="flex w-full items-center justify-between gap-3 bg-gray-50 px-5 py-3 text-left transition-colors hover:bg-gray-100"
      >
        <span className="text-sm font-semibold text-dims-text-dark">
          {title}
        </span>
        <span className="flex items-center gap-3">
          {headerRight}
          <ChevronDown
            className={cn(
              "h-4 w-4 shrink-0 text-gray-500 transition-transform",
              open && "rotate-180"
            )}
          />
        </span>
      </button>

      {open && <div className={cn("p-0", bodyClassName)}>{children}</div>}
    </div>
  );
}
