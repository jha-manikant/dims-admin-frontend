import { Column } from "@/components/common/data-table/types";
import IconButton from "@/components/common/IconButton";
import { PencilIcon } from "lucide-react";

export interface ManageUser {
  userName: string;
  userType: string;
  court: string;
}

export const createManageUsersColumns = (
  onAction: (action: string, row: ManageUser) => void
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
  {
    key: "actions",
    header: "Actions",
    sortable: false,
    searchable: false,
    width: "100px",
    minWidth: "100px",
    render: (_value: unknown, row: ManageUser) => (
      <div className="flex items-center justify-center">
        <IconButton
          icon={PencilIcon}
          iconSize={16}
          aria-label="Edit"
          className=""
          onClick={() => onAction("edit", row)}
        />
      </div>
    ),
  },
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
