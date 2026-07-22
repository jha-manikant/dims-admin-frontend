import { Column } from "@/components/common/data-table/types";
import IconButton from "@/components/common/IconButton";
import StatusChip from "@/components/common/StatusChip";
import { StepperStep } from "@/components/common/Stepper";
import type { DataTransferTemplateSummary } from "@/lib/api/dataTransferTemplates";
import { Copy, Pencil, Trash2 } from "lucide-react";

// ─── Types ───────────────────────────────────────────────────────────────────

/**
 * The Template List row. Sourced from the API (`DataTransferTemplateSummary`);
 * re-exported under the feature's own name so components don't reach into the
 * API layer for it.
 */
export type DataTransferTemplate = DataTransferTemplateSummary;

export interface TemplateDetailsFormValues {
  templateName: string;
  /**
   * Global Entity id, from the Case Management `GetGlobalEntityList` API.
   * Required — the backend rejects a create/update without it.
   */
  entityId: string;
  /** Entity display name, resolved on select. */
  entityName: string;
  /** Docket id, from the Case Management `GetDockets` API. */
  docketType: string;
  /** Docket display name, resolved on select for the Template List. */
  docketName: string;
}

/** A data file uploaded in Step 2 — only its name, type and column headers are kept. */
export interface UploadedDataFile {
  id: string;
  name: string;
  type: "CSV" | "XLSX";
  /** Column headers captured from the file. */
  columns: string[];
  /** ISO timestamp; rendered via `formatTemplateDate`. */
  uploadedOn: string;
}

export type TemplateRowAction = "copy" | "edit" | "delete";

export interface TemplateColumnPerms {
  canCopy?: boolean;
  canEdit?: boolean;
  canDelete?: boolean;
}

// ─── Wizard steps ──────────────────────────────────────────────────────────────

export const TEMPLATE_WIZARD_STEPS: StepperStep[] = [
  { label: "Template Details" },
  { label: "Upload Data Files" },
  { label: "Map Data Points" },
  { label: "Upload Mapping File" },
];

// ─── Helpers ───────────────────────────────────────────────────────────────────

/** Formats an ISO timestamp as e.g. `Jun 19, 2026 08:24 PM`. */
export function formatTemplateDate(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;

  const datePart = new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "2-digit",
    year: "numeric",
  }).format(date);
  const timePart = new Intl.DateTimeFormat("en-US", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  }).format(date);

  return `${datePart} ${timePart}`;
}

// ─── Columns ───────────────────────────────────────────────────────────────────

export const createTemplateColumns = (
  onAction: (action: TemplateRowAction, row: DataTransferTemplate) => void,
  perms: TemplateColumnPerms = {}
): Column<Record<string, unknown>>[] => {
  const { canCopy = true, canEdit = true, canDelete = true } = perms;
  const hasActions = canCopy || canEdit || canDelete;

  const columns: Column<DataTransferTemplate>[] = [
    {
      key: "templateName",
      header: "Template Name",
      sortable: true,
      searchable: true,
      minWidth: "280px",
    },
    {
      key: "docketName",
      header: "Docket Type",
      sortable: true,
      searchable: true,
      minWidth: "180px",
      render: (_value, row) => row.docketName || row.docketType,
    },
    {
      key: "status",
      header: "Status",
      sortable: true,
      searchable: false,
      width: "120px",
      minWidth: "120px",
      render: (_value, row) =>
        row.status === "final" ? (
          <StatusChip label="Final" color="green" />
        ) : (
          <StatusChip label="Draft" color="yellow" />
        ),
    },
    {
      key: "createdOn",
      header: "Created On",
      sortable: true,
      minWidth: "200px",
      render: (value) => formatTemplateDate(String(value ?? "")),
    },
    {
      key: "createdBy",
      header: "Created By",
      sortable: true,
      searchable: true,
      minWidth: "180px",
    },
    ...(hasActions
      ? ([
          {
            key: "actions",
            header: "Actions",
            sortable: false,
            searchable: false,
            width: "130px",
            minWidth: "130px",
            render: (_value, row) => (
              <div className="flex items-center gap-1">
                {canCopy && (
                  <IconButton
                    icon={Copy}
                    iconSize={16}
                    tooltip="Copy"
                    onClick={() => onAction("copy", row)}
                  />
                )}
                {canEdit && (
                  <IconButton
                    icon={Pencil}
                    iconSize={16}
                    tooltip="Edit"
                    onClick={() => onAction("edit", row)}
                  />
                )}
                {canDelete && (
                  <IconButton
                    icon={Trash2}
                    iconSize={16}
                    color="red"
                    tooltip="Delete"
                    onClick={() => onAction("delete", row)}
                  />
                )}
              </div>
            ),
          },
        ] as Column<DataTransferTemplate>[])
      : []),
  ];

  return columns as unknown as Column<Record<string, unknown>>[];
};
