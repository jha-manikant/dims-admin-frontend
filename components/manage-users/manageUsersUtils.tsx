import { Column } from "@/components/common/data-table/types";

export const handleAddUser = () => {
  return null;
};

export const createManageUsersColumns = (): Column<unknown>[] => [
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
];

export const manageUsersDummyData = [
  { userName: "Adity Sharma", userType: "Agency/Provider", court: "Datagain Test Court" },
  { userName: "Dims Judge", userType: "Judge", court: "1st Judicial Demo Court" },
];
