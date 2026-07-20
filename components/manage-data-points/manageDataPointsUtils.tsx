import { Column } from "@/components/common/data-table/types";
import {
  HoverDropdownMenu,
  MenuItem,
} from "@/components/common/HoverDropdownMenu";
import IconButton from "@/components/common/IconButton";
import { StepperStep } from "@/components/common/Stepper";
import { formatTemplateDate } from "@/components/data-transfer-template/dataTransferTemplateUtils";
import { DataPointMappingEntity } from "@/lib/dims/mappings";
import { Eye, MoreVertical, Pencil, Trash2 } from "lucide-react";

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

/** Total data points across all pages of a mapping. */
export function countDataPoints(mapping: DataPointMappingEntity): number {
  return mapping.pages.reduce((sum, p) => sum + p.dataPoints.length, 0);
}

// ─── Columns ─────────────────────────────────────────────────────────────────

export const createManageDataPointsColumns = (
  onAction: (action: MappingRowAction, row: DataPointMappingEntity) => void,
  perms: MappingColumnPerms = {}
): Column<Record<string, unknown>>[] => {
  const { canView = true, canEdit = true, canDelete = true } = perms;

  const menuItems: MenuItem[] = [
    ...(canView
      ? [{ label: "View", action: "view", icon: <Eye size={16} /> }]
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

  const columns: Column<DataPointMappingEntity>[] = [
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
        const n = row.pages.length;
        const dp = countDataPoints(row);
        return (
          <span title={row.pages.map((p) => p.pageName).join(", ")}>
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
                    aria-label="Mapping actions"
                  />
                }
                menuItems={menuItems}
                onAction={(action) =>
                  onAction(action as MappingRowAction, row)
                }
                align="right"
              />
            ),
          },
        ] as Column<DataPointMappingEntity>[])
      : []),
  ];

  return columns as unknown as Column<Record<string, unknown>>[];
};
