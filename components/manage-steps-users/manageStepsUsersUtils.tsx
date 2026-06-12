import { Column } from "@/components/common/data-table/types";
import IconButton from "@/components/common/IconButton";
import { PencilIcon } from "lucide-react";

export interface StepsUser {
  name: string;
  email: string;
  entity: string;
}

export interface ManageStepsUsersColumnPerms {
  canEdit?: boolean;
}

export const createManageStepsUsersColumns = (
  onAction: (action: string, row: StepsUser) => void,
  perms: ManageStepsUsersColumnPerms = {}
): Column<StepsUser>[] => [
  {
    key: "name",
    header: "Name",
    sortable: true,
    searchable: true,
    minWidth: "250px",
  },
  {
    key: "email",
    header: "Email",
    sortable: true,
    searchable: true,
    minWidth: "250px",
  },
  {
    key: "entity",
    header: "Entity",
    sortable: true,
    searchable: true,
    minWidth: "250px",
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
          render: (_value: unknown, row: StepsUser) => {
            return (
              <div className="flex items-center justify-center">
                <IconButton
                  icon={PencilIcon}
                  iconSize={16}
                  aria-label="Edit"
                  onClick={() => onAction("edit", row)}
                />
              </div>
            );
          },
        },
      ] as Column<StepsUser>[])
    : []),
];

export const manageStepsUsersDummyData: StepsUser[] = [
  { name: "Aakanksha Suryawanshi", email: "akshu.11@gmail.com", entity: "Test Steps Entity" },
  { name: "Aditya Singh", email: "abc@gmail.com", entity: "STEPs Test" },
];
