"use client";

import { cn } from "@/lib/utils";

export interface PillTab {
  key: string;
  label: string;
}

interface PillTabsProps {
  tabs: readonly PillTab[];
  activeKey: string;
  onChange: (key: string) => void;
  className?: string;
}

/**
 * Pill-style tab navigation. The active tab is filled with the primary color;
 * inactive tabs use a subtle outline. Used for grouping related sub-pages
 * (e.g. Billing Address / Shipping Address / Contacts on a lab details page).
 */
export default function PillTabs({
  tabs,
  activeKey,
  onChange,
  className,
}: PillTabsProps) {
  return (
    <div className={cn("flex flex-wrap items-center gap-3", className)}>
      {tabs.map((tab) => {
        const isActive = tab.key === activeKey;
        return (
          <button
            key={tab.key}
            type="button"
            onClick={() => onChange(tab.key)}
            className={cn(
              "px-5 py-2 rounded-full text-sm font-semibold transition-colors border cursor-pointer",
              isActive
                ? "bg-dims-primary text-white border-dims-primary"
                : "bg-white text-dims-text-dark border-gray-300 hover:border-dims-primary hover:text-dims-primary"
            )}
          >
            {tab.label}
          </button>
        );
      })}
    </div>
  );
}
