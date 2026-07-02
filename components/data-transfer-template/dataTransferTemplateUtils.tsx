import { Column } from "@/components/common/data-table/types";
import {
  HoverDropdownMenu,
  MenuItem,
} from "@/components/common/HoverDropdownMenu";
import IconButton from "@/components/common/IconButton";
import { StepperStep } from "@/components/common/Stepper";
import { Copy, MoreVertical, Pencil, Trash2 } from "lucide-react";

// ─── Types ───────────────────────────────────────────────────────────────────

export interface DataTransferTemplate {
  id: string;
  templateName: string;
  docketType: string;
  /** ISO timestamp; rendered via `formatTemplateDate`. */
  createdOn: string;
  createdBy: string;
}

export interface TemplateDetailsFormValues {
  templateName: string;
  /** Global Entity id (drives the docket list). From the Survey Management API. */
  entityId: string;
  /** Global Entity display name, resolved on select for the Template List. */
  entityName: string;
  /** Program (docket) id from the Survey Management API. */
  docketType: string;
  /** Program (docket) display name, resolved on select for the Template List. */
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

// Entity and Docket (Program) options are fetched from the Survey Management API
// at runtime — see `hooks/useSurveyLookups.ts` and `steps/TemplateDetailsStep`.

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

  const menuItems: MenuItem[] = [
    ...(canCopy
      ? [{ label: "Copy", action: "copy", icon: <Copy size={16} /> }]
      : []),
    ...(canEdit
      ? [{ label: "Edit", action: "edit", icon: <Pencil size={16} /> }]
      : []),
    ...(canDelete
      ? [
          {
            label: "Delete",
            action: "delete",
            icon: <Trash2 size={16} />,
            className: "text-dims-red",
          },
        ]
      : []),
  ];

  const columns: Column<DataTransferTemplate>[] = [
    {
      key: "templateName",
      header: "Template Name",
      sortable: true,
      searchable: true,
      minWidth: "280px",
    },
    {
      key: "docketType",
      header: "Docket Type",
      sortable: true,
      searchable: true,
      minWidth: "180px",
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
    ...(menuItems.length > 0
      ? ([
          {
            key: "actions",
            header: "Actions",
            sortable: false,
            searchable: false,
            width: "100px",
            minWidth: "100px",
            render: (_value, row) => (
              <HoverDropdownMenu
                trigger={
                  <IconButton
                    icon={MoreVertical}
                    iconSize={18}
                    variant="outlined"
                    aria-label="Template actions"
                  />
                }
                menuItems={menuItems}
                onAction={(action) =>
                  onAction(action as TemplateRowAction, row)
                }
                align="right"
              />
            ),
          },
        ] as Column<DataTransferTemplate>[])
      : []),
  ];

  return columns as unknown as Column<Record<string, unknown>>[];
};

// ─── Dummy data (mirrors the design) ───────────────────────────────────────────

export const dataTransferTemplateDummyData: DataTransferTemplate[] = [
  {
    id: "1",
    templateName: "TC - Participant Import Template",
    docketType: "Adult Docket",
    createdOn: "2026-06-19T20:24:00",
    createdBy: "Bhavika Negi",
  },
  {
    id: "2",
    templateName: "DUI - Case Import Template",
    docketType: "DUI",
    createdOn: "2026-06-18T11:52:00",
    createdBy: "Manikant Jha",
  },
  {
    id: "3",
    templateName: "Probation – Supervision Template",
    docketType: "Probation",
    createdOn: "2026-06-18T13:15:00",
    createdBy: "Tanuja Pawar",
  },
  {
    id: "4",
    templateName: "LIMS – Lab Results Template",
    docketType: "LIMS",
    createdOn: "2026-06-18T11:53:00",
    createdBy: "Vivek Jha",
  },
];
