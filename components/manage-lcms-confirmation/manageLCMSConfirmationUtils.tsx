import { Column } from "@/components/common/data-table/types";
import IconButton from "@/components/common/IconButton";
import { EyeIcon, PencilIcon } from "lucide-react";

export interface LCMSLab {
  id: string;
  businessName: string;
  friendlyName: string;
  timezone: string;
  barcodeLength: number;
}

export const handleAddLCMSLab = () => {
  return null;
};

export interface LcmsColumnPerms {
  canEdit?: boolean;
}

export const createManageLCMSColumns = (
  onAction: (action: string, row: LCMSLab) => void,
  perms: LcmsColumnPerms = {}
): Column<LCMSLab>[] => [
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
    width: "120px",
    minWidth: "120px",
    render: (_value: unknown, row: LCMSLab) => {
      return (
        <div className="flex items-center justify-center gap-2">
          <IconButton
            icon={EyeIcon}
            iconSize={16}
            tooltip="View"
            onClick={() => onAction("view", row)}
          />
          {perms.canEdit && (
            <IconButton
              icon={PencilIcon}
              iconSize={16}
              tooltip="Edit"
              onClick={() => onAction("edit", row)}
            />
          )}
        </div>
      );
    },
  },
];

export const manageLCMSDummyData: LCMSLab[] = [
  {
    id: "a1",
    businessName: "A1",
    friendlyName: "mp",
    timezone: "(GMT-11:00) Midway Island, Samoa",
    barcodeLength: 10,
  },
  {
    id: "qlabs",
    businessName: "QLabs",
    friendlyName: "QLabs",
    timezone: "(GMT-05:00) Eastern Time (US & Canada)",
    barcodeLength: 6,
  },
];
