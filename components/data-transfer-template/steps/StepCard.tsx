import { cn } from "@/lib/utils";
import { ReactNode } from "react";

interface StepCardProps {
  title: string;
  subtitle?: string;
  /** Optional action(s) shown on the top-right of the card header. */
  headerRight?: ReactNode;
  children: ReactNode;
  className?: string;
}

/**
 * Shared chrome for each wizard step: a white card with a teal step title, a
 * muted subtitle, and an optional top-right action slot.
 */
export default function StepCard({
  title,
  subtitle,
  headerRight,
  children,
  className,
}: StepCardProps) {
  return (
    <div className={cn("rounded-lg border border-gray-300 bg-white p-6", className)}>
      <div className="flex items-start justify-between gap-4">
        <div>
          <h3 className="text-base font-semibold text-dims-primary">{title}</h3>
          {subtitle && <p className="mt-1 text-sm text-gray-500">{subtitle}</p>}
        </div>
        {headerRight && <div className="shrink-0">{headerRight}</div>}
      </div>

      <div className="mt-6">{children}</div>
    </div>
  );
}
