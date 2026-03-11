import { cn } from "@/lib/utils";
import { Typography } from "../../ui/typography";

export interface TableTagProps {
  label: string;
  count?: number;
  dotColor?: string;
  className?: string;
}

export function TableTag({
  label,
  count,
  dotColor = "#10B981",
  className,
}: TableTagProps) {
  return (
    <div className={cn("flex items-center gap-2", className)}>
      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white border border-darkGray">
        <span
          className="h-2 w-2 rounded-full"
          style={{ backgroundColor: dotColor }}
        />
        <Typography size="xs" color="default" weight="normal">
          {label}
        </Typography>
      </span>
      {count !== undefined && count > 0 && (
        <Typography size="xs" color="gray" weight="normal">
          +{count}
        </Typography>
      )}
    </div>
  );
}
