import { Column } from "@/components/common/data-table/types";
import StatusChip from "@/components/common/StatusChip";
import { formatOnboardingDate } from "@/components/data-onboarding/dataOnboardingUtils";
import {
  ValidationError,
  ValidationErrorStatus,
  ValidationErrorType,
  VALIDATION_ERROR_TYPE_LABELS,
} from "@/components/data-onboarding/steps/onboardingValidationUtils";
import { FilePlus2, FileX2, Grid2x2X } from "lucide-react";

const errorTypeIcons: Record<ValidationErrorType, typeof FileX2> = {
  template_file_missing: FileX2,
  additional_file_uploaded: FilePlus2,
  column_mismatch: Grid2x2X,
};

const statusMeta: Record<
  ValidationErrorStatus,
  { label: string; color: "red" | "yellow" | "green" }
> = {
  open: { label: "Open", color: "red" },
  needs_review: { label: "Needs Review", color: "yellow" },
  overridden: { label: "Overridden", color: "green" },
};

/**
 * Columns for the Step 2 Error Grid. Row selection is handled by the DataTable's
 * own checkbox column, so no select column is defined here.
 */
export const createValidationErrorColumns = (): Column<
  Record<string, unknown>
>[] => {
  const columns: Column<ValidationError>[] = [
    {
      key: "type",
      header: "Error Type",
      sortable: true,
      minWidth: "200px",
      render: (_value, row) => {
        const Icon = errorTypeIcons[row.type];
        return (
          <span className="flex items-center gap-2">
            <Icon size={16} className="shrink-0 text-dims-red" />
            {VALIDATION_ERROR_TYPE_LABELS[row.type]}
          </span>
        );
      },
    },
    {
      key: "fileName",
      header: "File Name",
      sortable: true,
      minWidth: "220px",
    },
    {
      key: "expectedValue",
      header: "Expected Value",
      sortable: true,
      minWidth: "200px",
    },
    {
      key: "uploadedValue",
      header: "Uploaded Value",
      sortable: true,
      minWidth: "200px",
    },
    {
      key: "description",
      header: "Error Description",
      minWidth: "280px",
      render: (_value, row) => (
        <div>
          {row.description}
          {row.status === "overridden" && row.overrideReason && (
            <span className="mt-1 block text-xs text-gray-400">
              Overridden by {row.overriddenBy}
              {row.overriddenAt
                ? ` on ${formatOnboardingDate(row.overriddenAt)}`
                : ""}
              : {row.overrideReason}
            </span>
          )}
        </div>
      ),
    },
    {
      key: "status",
      header: "Status",
      sortable: true,
      width: "150px",
      minWidth: "150px",
      render: (_value, row) => {
        const meta = statusMeta[row.status];
        return <StatusChip label={meta.label} color={meta.color} />;
      },
    },
  ];

  return columns as unknown as Column<Record<string, unknown>>[];
};
