import { Column } from "@/components/common/data-table/types";
import { PencilIcon } from "lucide-react";
import IconButton from "../common/IconButton";

export interface ManageRole {
  role: string;
}

export interface ManageRolesColumnPerms {
  canEdit?: boolean;
}

export const createManageRolesColumns = (
  onEdit: (row: ManageRole) => void,
  perms: ManageRolesColumnPerms = {}
): Column<Record<string, unknown>>[] => {
  const columns: Column<ManageRole>[] = [
    {
      key: "role",
      header: "Role",
      sortable: true,
      searchable: true,
      minWidth: "250px",
    },
    ...(perms.canEdit
      ? ([
          {
            key: "actions",
            header: "Actions",
            width: "80px",
            sortable: false,
            minWidth: "80px",
            render: (_, row) => (
              <IconButton
                icon={PencilIcon}
                iconSize={16}
                onClick={() => onEdit(row)}
                tooltip="Edit"
              />
            ),
          },
        ] as Column<ManageRole>[])
      : []),
  ];
  return columns as unknown as Column<Record<string, unknown>>[];
};

export const manageRolesDummyData: ManageRole[] = [
  { role: "Attorney" },
  { role: "Contract Manager" },
  { role: "Coordinator" },
  { role: "Court Admin" },
  { role: "Judge" },
  { role: "Primary Case Manager" },
  { role: "Secondary Case Manager" },
  { role: "Treatment Provider" },
];
