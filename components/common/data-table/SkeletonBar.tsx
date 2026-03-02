import { cn } from "@/lib/utils";

export function SkeletonBar({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        "rounded-md min-h-[14px] w-full overflow-hidden relative",
        "bg-dark-gray animate-pulse",
        "table-skeleton-bar",
        className
      )}
    >
      <div className="absolute inset-0 table-skeleton-shimmer" aria-hidden />
    </div>
  );
}
