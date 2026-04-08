import { Column } from "@/components/common/data-table/types";
import IconButton from "@/components/common/IconButton";
import { PencilIcon } from "lucide-react";

export interface Assay {
  id: string;
  assayName: string;
  shortCode: string;
  transferCode: string;
  status: "active" | "inactive";
  assayType: string;
  assayResultValue: string;
  units: string;
  referenceRange: string;
  sortingPriority: string;
}

export const createAssaysColumns = (
  onAction: (action: string, row: Assay) => void
): Column<Assay>[] => [
  {
    key: "assayName",
    header: "Assay Name",
    sortable: true,
    searchable: true,
    minWidth: "200px",
  },
  {
    key: "shortCode",
    header: "Short Code",
    sortable: true,
    searchable: true,
    minWidth: "150px",
  },
  {
    key: "transferCode",
    header: "Transfer Code",
    sortable: true,
    searchable: true,
    minWidth: "150px",
  },
  {
    key: "status",
    header: "Status",
    sortable: true,
    searchable: false,
    minWidth: "120px",
    render: (_value, row) => (
      <span
        className={
          row.status === "active"
            ? "text-dims-primary font-medium capitalize"
            : "text-gray-500 capitalize"
        }
      >
        {row.status}
      </span>
    ),
  },
  {
    key: "actions",
    header: "Edit",
    sortable: false,
    searchable: false,
    width: "80px",
    minWidth: "80px",
    render: (_value, row) => (
      <div className="flex items-center justify-center">
        <IconButton
          icon={PencilIcon}
          iconSize={16}
          tooltip="Edit"
          onClick={() => onAction("edit", row)}
        />
      </div>
    ),
  },
];

export const assaysDummyData: Assay[] = [];
