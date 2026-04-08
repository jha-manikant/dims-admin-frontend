import { Column } from "@/components/common/data-table/types";
import IconButton from "@/components/common/IconButton";
import { PencilIcon } from "lucide-react";

export interface PanelPricing {
  id: string;
  panelName: string;
  labPrice1: string;
  labPrice2: string;
  dimsPrice1: string;
  dimsPrice2: string;
  status: "active" | "inactive";
}

export const createPanelPricingColumns = (
  onAction: (action: string, row: PanelPricing) => void
): Column<PanelPricing>[] => [
  {
    key: "panelName",
    header: "Panel Name",
    sortable: true,
    searchable: true,
    minWidth: "200px",
  },
  {
    key: "labPrice1",
    header: "Lab Price 1",
    sortable: true,
    searchable: false,
    minWidth: "120px",
  },
  {
    key: "labPrice2",
    header: "Lab Price 2",
    sortable: true,
    searchable: false,
    minWidth: "120px",
  },
  {
    key: "dimsPrice1",
    header: "DIMS Price 1",
    sortable: true,
    searchable: false,
    minWidth: "120px",
  },
  {
    key: "dimsPrice2",
    header: "DIMS Price 2",
    sortable: true,
    searchable: false,
    minWidth: "120px",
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

export const panelPricingDummyData: PanelPricing[] = [];
