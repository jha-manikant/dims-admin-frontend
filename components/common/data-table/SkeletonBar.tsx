import { cn } from "@/lib/utils";

export function SkeletonBar({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        "rounded-md min-h-[14px] w-full bg-dims-neutral animate-pulse",
        className
      )}
    />
  );
}
