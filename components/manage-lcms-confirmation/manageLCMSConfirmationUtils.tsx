import { Column } from "@/components/common/data-table/types";
import IconButton from "@/components/common/IconButton";
import { PencilIcon } from "lucide-react";

export const handleAddLCMSLab = () => {
  return null;
};

export const createManageLCMSColumns = (
  onAction: (action: string, row: unknown) => void
): Column<unknown>[] => [
  {
    key: "businessName",
    header: "Business Name",
    sortable: true,
    searchable: true,
    minWidth: "200px",
  },
  {
    key: "friendlyName",
    header: "Friendly Name",
    sortable: true,
    searchable: true,
    minWidth: "200px",
  },
  {
    key: "timezone",
    header: "Timezone",
    sortable: true,
    searchable: true,
    minWidth: "300px",
  },
  {
    key: "barcodeLength",
    header: "Barcode Length",
    sortable: true,
    searchable: false,
    minWidth: "150px",
  },
  {
    key: "viewDetails",
    header: "View Details",
    sortable: false,
    searchable: false,
    width: "150px",
    minWidth: "150px",
    render: (_value: unknown, row: unknown) => {
      return (
        <div className="flex items-center justify-center">
          <button
            className="px-4 py-2 bg-primary text-white rounded-full text-sm"
            onClick={() => onAction("view", row)}
          >
            View Details
          </button>
        </div>
      );
    },
  },
  {
    key: "actions",
    header: "Actions",
    sortable: false,
    searchable: false,
    width: "100px",
    minWidth: "100px",
    render: (_value: unknown, row: unknown) => {
      return (
        <div className="flex items-center justify-center">
          <IconButton
            icon={PencilIcon}
            iconSize={16}
            aria-label="Edit"
            className="text-primary"
            onClick={() => onAction("edit", row)}
          />
        </div>
      );
    },
  },
];

export const manageLCMSDummyData = [
  {
    businessName: "A1",
    friendlyName: "mp",
    timezone: "(GMT-11:00) Midway Island, Samoa",
    barcodeLength: 10,
  },
  {
    businessName: "QLabs",
    friendlyName: "QLabs",
    timezone: "(GMT-05:00) Eastern Time (US & Canada)",
    barcodeLength: 6,
  },
];
