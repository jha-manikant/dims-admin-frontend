import { Column } from "@/components/common/data-table/types";
import IconButton from "@/components/common/IconButton";
import { PencilIcon } from "lucide-react";

export interface ManageUser {
  userName: string;
  userType: string;
  court: string;
}

export interface ManageUsersColumnPerms {
  canEdit?: boolean;
}

export const createManageUsersColumns = (
  onAction: (action: string, row: ManageUser) => void,
  perms: ManageUsersColumnPerms = {}
): Column<ManageUser>[] => [
  {
    key: "userName",
    header: "User Name",
    sortable: true,
    searchable: true,
    minWidth: "250px",
  },
  {
    key: "userType",
    header: "User Type",
    sortable: true,
    searchable: true,
    minWidth: "200px",
  },
  {
    key: "court",
    header: "Court",
    sortable: true,
    searchable: true,
    minWidth: "300px",
  },
  ...(perms.canEdit
    ? ([
        {
          key: "actions",
          header: "Actions",
          sortable: false,
          searchable: false,
          width: "100px",
          minWidth: "100px",
          render: (_value: unknown, row: ManageUser) => (
            <div className="flex items-center justify-center">
              {perms.canEdit && (
                <IconButton
                  icon={PencilIcon}
                  iconSize={16}
                  aria-label="Edit"
                  onClick={() => onAction("edit", row)}
                />
              )}
            </div>
          ),
        },
      ] as Column<ManageUser>[])
    : []),
];

export const manageUsersDummyData: ManageUser[] = [
  {
    userName: "Adity Sharma",
    userType: "Agency/Provider",
    court: "Datagain Test Court",
  },
  {
    userName: "Dims Coordinator",
    userType: "Supervisor",
    court: "1st JD Adult Treatment Court - Rio Arriba, NM",
  },
  {
    userName: "Dims Judge",
    userType: "Judge",
    court: "1st Judicial Demo Court",
  },
  {
    userName: "Rishi Darira",
    userType: "Judge",
    court: "1st Judicial Demo Court",
  },
  {
    userName: "Joe Mitchell",
    userType: "Agency/Provider",
    court: "Datagain Test Court",
  },
  {
    userName: "Don Harris",
    userType: "Judge",
    court: "1st JD Adult Treatment Court - Rio Arriba, NM",
  },
  {
    userName: "Adam Flores",
    userType: "Drug Court Coordinator",
    court: "1st JD Adult Treatment Court - Rio Arriba, NM",
  },
];
