import { Column } from "@/components/common/data-table/types";
import IconButton from "@/components/common/IconButton";
import { EyeIcon, PencilIcon } from "lucide-react";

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
            icon={EyeIcon}
            iconSize={16}
            aria-label="Edit"
            className="text-primary"
            onClick={() => onAction("edit", row)}
          />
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
