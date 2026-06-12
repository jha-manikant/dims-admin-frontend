import { Column } from "@/components/common/data-table/types";
import IconButton from "@/components/common/IconButton";
import { PencilIcon } from "lucide-react";

export interface StepsEntity {
  entity: string;
  address: string;
}

export interface ManageStepsEntityColumnPerms {
  canEdit?: boolean;
}

export const createManageStepsEntityColumns = (
  onAction: (action: string, row: StepsEntity) => void,
  perms: ManageStepsEntityColumnPerms = {}
): Column<StepsEntity>[] => [
  {
    key: "entity",
    header: "Entity",
    sortable: true,
    searchable: true,
    minWidth: "250px",
  },
  {
    key: "address",
    header: "Address",
    sortable: true,
    searchable: true,
    minWidth: "350px",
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
          render: (_value: unknown, row: StepsEntity) => {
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
      ] as Column<StepsEntity>[])
    : []),
];

export const manageStepsEntityDummyData: StepsEntity[] = [
  { entity: "demo", address: "Gurgaon, India - 122001" },
  { entity: "Testing1", address: "1000 New York Ave" },
  { entity: "Demo Court", address: "Demo Address" },
  { entity: "Steps Demo", address: "405 6th Ave F, Gurgaon - 122001" },
  { entity: "STEPs Test", address: "Bozeman, MT - 59718" },
];
