import { Column } from "@/components/common/data-table/types";

export const handleAddRole = () => {
  return null;
};

export const createManageRolesColumns = (): Column<unknown>[] => [
  {
    key: "role",
    header: "Role",
    sortable: true,
    searchable: true,
    minWidth: "250px",
  },
];

export const manageRolesDummyData = [
  { role: "Attorney" },
  { role: "Contract Manager" },
  { role: "Coordinator" },
  { role: "Court Admin" },
  { role: "Judge" },
  { role: "Primary Case Manager" },
  { role: "Secondary Case Manager" },
  { role: "Treatment Provider" },
];
