import { Column } from "@/components/common/data-table/types";
import IconButton from "@/components/common/IconButton";
import { StepperStep } from "@/components/common/Stepper";
import { formatTemplateDate } from "@/components/data-transfer-template/dataTransferTemplateUtils";
import { DataPointMappingSummary } from "@/lib/dims/mappings";
import { Eye, Pencil, Trash2 } from "lucide-react";

// ─── Wizard steps ────────────────────────────────────────────────────────────

export const MAPPING_WIZARD_STEPS: StepperStep[] = [
  { label: "Mapping Details" },
  { label: "Pages & Data Points" },
];

// ─── Row actions ─────────────────────────────────────────────────────────────

export type MappingRowAction = "view" | "edit" | "delete";

export interface MappingColumnPerms {
  canView?: boolean;
  canEdit?: boolean;
  canDelete?: boolean;
}

// ─── Columns ─────────────────────────────────────────────────────────────────

export const createManageDataPointsColumns = (
  onAction: (action: MappingRowAction, row: DataPointMappingSummary) => void,
  perms: MappingColumnPerms = {}
): Column<Record<string, unknown>>[] => {
  const { canView = true, canEdit = true, canDelete = true } = perms;
  const hasActions = canView || canEdit || canDelete;

  const columns: Column<DataPointMappingSummary>[] = [
    {
      key: "mappingName",
      header: "Mapping Name",
      sortable: true,
      searchable: true,
      minWidth: "260px",
    },
    {
      key: "docketName",
      header: "Docket",
      sortable: true,
      searchable: true,
      minWidth: "180px",
    },
    {
      key: "pages",
      header: "Pages",
      sortable: false,
      searchable: false,
      minWidth: "140px",
      render: (_value, row) => {
        const n = row.pageCount;
        const dp = row.dataPointCount;
        return (
          <span>
            {n} page{n === 1 ? "" : "s"} · {dp} data point{dp === 1 ? "" : "s"}
          </span>
        );
      },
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
                {canView && (
                  <IconButton
                    icon={Eye}
                    iconSize={16}
                    tooltip="View"
                    onClick={() => onAction("view", row)}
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
        ] as Column<DataPointMappingSummary>[])
      : []),
  ];

  return columns as unknown as Column<Record<string, unknown>>[];
};
