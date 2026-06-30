import { cn } from "@/lib/utils";
import type { LucideIcon } from "lucide-react";

export type StatCardColor = "teal" | "blue" | "green" | "yellow" | "red" | "gray";

interface StatCardProps {
  icon?: LucideIcon;
  label: string;
  value: number | string;
  color?: StatCardColor;
  className?: string;
}

// Soft-tint badge background + saturated icon color, one per color.
const badgeStyles: Record<StatCardColor, string> = {
  teal: "bg-dims-primary-tint text-dims-primary",
  blue: "bg-blue-100 text-blue-600",
  green: "bg-emerald-100 text-emerald-600",
  yellow: "bg-amber-100 text-amber-600",
  red: "bg-red-100 text-red-600",
  gray: "bg-gray-100 text-gray-500",
};

/**
 * Compact summary metric: a tinted icon badge beside a value and label. Designed
 * for rows of at-a-glance stats (e.g. a mapping summary). Reusable anywhere a
 * small KPI tile is needed.
 */
export default function StatCard({
  icon: Icon,
  label,
  value,
  color = "gray",
  className,
}: StatCardProps) {
  return (
    <div
      className={cn(
        "flex items-center gap-3 rounded-lg border border-gray-200 bg-white p-4",
        className
      )}
    >
      {Icon && (
        <span
          className={cn(
            "flex h-9 w-9 shrink-0 items-center justify-center rounded-lg",
            badgeStyles[color]
          )}
        >
          <Icon size={18} />
        </span>
      )}
      <div className="min-w-0">
        <p className="text-lg font-semibold leading-tight text-dims-text-dark">
          {value}
        </p>
        <p className="truncate text-xs text-gray-500">{label}</p>
      </div>
    </div>
  );
}
