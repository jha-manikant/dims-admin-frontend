import { Column } from "@/components/common/data-table/types";
import { HoverDropdownMenu } from "@/components/common/HoverDropdownMenu";
import StatusChip, { StatusChipColor } from "@/components/common/StatusChip";
import { StepperStep } from "@/components/common/Stepper";
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  MoreVertical,
  Pencil,
  RefreshCw,
  Trash2,
} from "lucide-react";

// ─── Types ───────────────────────────────────────────────────────────────────

/** Lifecycle of an onboarding record after it has been saved. */
export type OnboardingStatus =
  | "scheduled"
  | "ran_with_errors"
  | "ran_with_no_errors";

export interface DataOnboardingRecord {
  id: string;
  entityName: string;
  templateAssociated: string;
  status: OnboardingStatus;
  scheduled: string;
}

export type OnboardingRowAction = "edit" | "reschedule" | "delete";

export interface OnboardingColumnPerms {
  canEdit?: boolean;
  canReschedule?: boolean;
  canDelete?: boolean;
}

/** A client data file uploaded in Step 1, with its parsed column headers. */
export interface OnboardingUploadedFile {
  id: string;
  name: string;
  type: "CSV" | "XLSX";
  columns: string[];
  uploadedOn: string;
}

// ─── Wizard steps ────────────────────────────────────────────────────────────

export const ONBOARDING_WIZARD_STEPS: StepperStep[] = [
  { label: "Upload Data" },
  { label: "Validation" },
];

// ─── Status presentation ─────────────────────────────────────────────────────

const statusMeta: Record<
  OnboardingStatus,
  { label: string; color: StatusChipColor; icon: typeof Clock }
> = {
  scheduled: { label: "Scheduled", color: "blue", icon: Clock },
  ran_with_errors: {
    label: "Ran with errors",
    color: "yellow",
    icon: AlertTriangle,
  },
  ran_with_no_errors: {
    label: "Ran with no errors",
    color: "green",
    icon: CheckCircle2,
  },
};

/** Status pill with its leading state icon, as shown in the grid. */
export function OnboardingStatusChip({ status }: { status: OnboardingStatus }) {
  const meta = statusMeta[status];
  const Icon = meta.icon;
  return (
    <StatusChip
      color={meta.color}
      label={meta.label}
      icon={<Icon className="h-3.5 w-3.5" />}
    />
  );
}

// ─── Helpers ─────────────────────────────────────────────────────────────────

/** Formats an ISO timestamp as e.g. `Jun 20, 2026 10:00 AM`. */
export function formatOnboardingDate(iso: string): string {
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

// ─── Columns ─────────────────────────────────────────────────────────────────

export const createDataOnboardingColumns = (
  onAction: (action: OnboardingRowAction, row: DataOnboardingRecord) => void,
  perms: OnboardingColumnPerms = {}
): Column<Record<string, unknown>>[] => {
  const { canEdit = true, canReschedule = true, canDelete = true } = perms;

  const menuItems = [
    ...(canEdit
      ? [{ label: "Edit", action: "edit", icon: <Pencil size={16} /> }]
      : []),
    ...(canReschedule
      ? [
          {
            label: "Reschedule Run",
            action: "reschedule",
            icon: <RefreshCw size={16} />,
          },
        ]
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

  const columns: Column<DataOnboardingRecord>[] = [
    {
      key: "entityName",
      header: "Entity Name",
      sortable: true,
      searchable: true,
      minWidth: "200px",
    },
    {
      key: "templateAssociated",
      header: "Template Associated",
      sortable: true,
      searchable: true,
      minWidth: "260px",
    },
    {
      key: "status",
      header: "Status",
      sortable: true,
      minWidth: "180px",
      render: (_value, row) => <OnboardingStatusChip status={row.status} />,
    },
    {
      key: "scheduled",
      header: "Scheduled",
      sortable: true,
      minWidth: "200px",
      render: (value) => formatOnboardingDate(String(value ?? "")),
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
              <div className="flex items-center justify-center">
                <HoverDropdownMenu
                  align="right"
                  menuItems={menuItems}
                  onAction={(action) =>
                    onAction(action as OnboardingRowAction, row)
                  }
                  trigger={
                    <span className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-md border border-gray-200 text-gray-500 hover:bg-gray-50">
                      <MoreVertical size={16} />
                    </span>
                  }
                />
              </div>
            ),
          },
        ] as Column<DataOnboardingRecord>[])
      : []),
  ];

  return columns as unknown as Column<Record<string, unknown>>[];
};

// ─── Dummy data (mirrors the design) ─────────────────────────────────────────

export const dataOnboardingDummyData: DataOnboardingRecord[] = [
  {
    id: "1",
    entityName: "Participants",
    templateAssociated: "TC - Participant Import Template",
    status: "scheduled",
    scheduled: "2026-06-20T10:00:00",
  },
  {
    id: "2",
    entityName: "Cases",
    templateAssociated: "DUI - Case Import Template",
    status: "ran_with_errors",
    scheduled: "2026-06-18T23:30:00",
  },
  {
    id: "3",
    entityName: "Supervision",
    templateAssociated: "Probation - Supervision Template",
    status: "ran_with_no_errors",
    scheduled: "2026-06-18T13:15:00",
  },
  {
    id: "4",
    entityName: "Lab Results",
    templateAssociated: "LIMS - Lab Results Template",
    status: "ran_with_no_errors",
    scheduled: "2026-06-17T09:05:00",
  },
];
