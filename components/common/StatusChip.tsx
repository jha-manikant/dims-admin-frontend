import { cn } from "@/lib/utils";

export type StatusChipColor =
  | "teal"
  | "red"
  | "green"
  | "blue"
  | "yellow"
  | "gray";

interface StatusChipProps {
  label: string;
  color?: StatusChipColor;
  className?: string;
  icon?: React.ReactNode;
}

// Pastel-bg + darker-text palette. The teal variant is the project's primary
// brand color (dims-primary-tint + dims-primary), and is the default so that
// "Active"-style statuses get the brand treatment out of the box.
const colorStyles: Record<StatusChipColor, string> = {
  teal: "bg-dims-primary-tint text-dims-primary",
  red: "bg-red-100 text-red-700",
  green: "bg-emerald-100 text-emerald-700",
  blue: "bg-blue-100 text-blue-700",
  yellow: "bg-amber-100 text-amber-700",
  gray: "bg-gray-100 text-gray-600",
};

/**
 * A pill-style status chip with pastel background and bold, readable text.
 * Use this for rendering statuses in table cells, detail views, etc.
 */
export default function StatusChip({
  label,
  color = "teal",
  className,
  icon,
}: StatusChipProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold leading-none whitespace-nowrap",
        icon && "gap-1.5",
        colorStyles[color],
        className
      )}
    >
      {icon}
      {label}
    </span>
  );
}
