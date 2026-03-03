import { Column } from "@/components/common/data-table/types";
import IconButton from "@/components/common/IconButton";
import { PencilIcon, Trash2Icon } from "lucide-react";

export interface PooledUser {
  userName: string;
  licenseCode: string;
  status: "Active" | "Inactive";
  createdDate: string;
}

export const createAnalyticsPooledUsersColumns = (
  onAction: (action: string, row: PooledUser) => void
): Column<PooledUser>[] => [
  {
    key: "userName",
    header: "User Name",
    sortable: true,
    searchable: true,
    minWidth: "250px",
  },
  {
    key: "licenseCode",
    header: "License Code",
    sortable: true,
    searchable: true,
    minWidth: "160px",
  },
  {
    key: "status",
    header: "Status",
    sortable: true,
    searchable: false,
    minWidth: "120px",
    render: (value: unknown) => {
      const isActive = value === "Active";
      return (
        <span
          className={
            isActive
              ? "text-sm font-semibold text-emerald-600"
              : "text-sm font-semibold text-gray-400"
          }
        >
          {String(value)}
        </span>
      );
    },
  },
  {
    key: "createdDate",
    header: "Created Date",
    sortable: true,
    searchable: false,
    minWidth: "180px",
  },
  {
    key: "actions",
    header: "Actions",
    sortable: false,
    searchable: false,
    width: "120px",
    minWidth: "120px",
    render: (_value: unknown, row: PooledUser) => (
      <div className="flex items-center gap-1">
        <IconButton
          icon={PencilIcon}
          iconSize={15}
          aria-label="Edit"
          onClick={() => onAction("edit", row)}
        />
        <IconButton
          icon={Trash2Icon}
          iconSize={15}
          aria-label="Delete"
          className="text-dims-red hover:bg-dims-red-light"
          onClick={() => onAction("delete", row)}
        />
      </div>
    ),
  },
];

export const analyticsPooledUsersDummyData: PooledUser[] = [
  {
    userName: "SD-0001",
    licenseCode: "CO",
    status: "Active",
    createdDate: "15/02/2026 08:37",
  },
  {
    userName: "SD-0002",
    licenseCode: "CO",
    status: "Active",
    createdDate: "15/02/2026 08:37",
  },
  {
    userName: "644181041575",
    licenseCode: "NJ",
    status: "Active",
    createdDate: "11/02/2026 11:08",
  },
  {
    userName: "tanuja@datagainservices.com",
    licenseCode: "NJ",
    status: "Active",
    createdDate: "09/02/2026 08:59",
  },
  {
    userName: "vivek@datagainservices.com",
    licenseCode: "NJ",
    status: "Active",
    createdDate: "01/02/2026 23:03",
  },
];

export const LICENSE_CODE_OPTIONS = [
  { label: "All License Codes", value: "all" },
  { label: "CO", value: "CO" },
  { label: "NJ", value: "NJ" },
];

export const STATUS_OPTIONS = [
  { label: "All Status", value: "all" },
  { label: "Active", value: "Active" },
  { label: "Inactive", value: "Inactive" },
];
