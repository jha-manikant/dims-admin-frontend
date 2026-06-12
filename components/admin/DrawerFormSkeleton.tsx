"use client";

import { SkeletonBar } from "@/components/common/data-table/SkeletonBar";

/**
 * Pulsing placeholder shown while an admin edit drawer loads its data, so the
 * loading state matches the table skeleton used across the app rather than a
 * lone spinner.
 */
export default function DrawerFormSkeleton({
  variant,
}: {
  variant: "user" | "role";
}) {
  return (
    <div role="status" aria-label="Loading" className="flex flex-col gap-6">
      {/* Field rows: a short label bar above a full-width input bar. */}
      <Field labelWidth="w-20" />
      <Field labelWidth="w-28" />
      {variant === "role" ? (
        <Field labelWidth="w-32" inputClassName="h-16" />
      ) : (
        <Field labelWidth="w-24" />
      )}

      {/* Toggle row. */}
      <div className="flex items-center justify-between gap-4">
        <SkeletonBar className="h-4 w-32" />
        <SkeletonBar className="h-6 w-11 rounded-full" />
      </div>

      {/* Section block: roles list (user) / permission matrix (role). */}
      <div className="flex flex-col gap-3 border-t border-gray-100 pt-6">
        <SkeletonBar className="h-4 w-40" />
        <div className="rounded-lg border border-gray-200 p-4 flex flex-col gap-3">
          {Array.from({ length: variant === "role" ? 4 : 3 }, (_, i) => (
            <SkeletonBar key={i} className="h-5" />
          ))}
        </div>
      </div>
    </div>
  );
}

function Field({
  labelWidth,
  inputClassName = "h-9",
}: {
  labelWidth: string;
  inputClassName?: string;
}) {
  return (
    <div className="flex flex-col gap-2">
      <SkeletonBar className={`h-3.5 ${labelWidth}`} />
      <SkeletonBar className={inputClassName} />
    </div>
  );
}
