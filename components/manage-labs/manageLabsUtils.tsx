import { Column } from "@/components/common/data-table/types";
import IconButton from "@/components/common/IconButton";
import { PencilIcon } from "lucide-react";

export const handleAddLab = () => {
  return null;
};

export const createManageLabsColumns = (
  onAction: (action: string, row: unknown) => void
): Column<unknown>[] => [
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

export const manageLabsDummyData = [
  {
    entity: "11th JD",
    address:
      "285 South Boardman Suite C Gallup, New Mexico-87301, Jalgaon, Iowa-324343",
  },
  {
    entity: "11th JD DWI REACT",
    address: "285 South Boardman Suite C, Gallup, New Mexico-87301",
  },
  {
    entity: "19th Judicial District Court Drug Lab",
    address: "300 North Blvd Suite 3501, Baton Rouge, Louisiana-70801",
  },
  {
    entity: "26th JDC Drug Court Lab",
    address: "3022 Old Minden Road Suite 218, Bossier City, Louisiana-71112",
  },
  {
    entity: "8th Judicial District Lab",
    address: "123 Court Street, Las Vegas, Nevada-89101",
  },
  {
    entity: "3rd District Court Lab",
    address: "456 Main Street, Santa Fe, New Mexico-87501",
  },
  {
    entity: "2nd Judicial Drug Lab",
    address: "789 Central Ave, Albuquerque, New Mexico-87102",
  },
  {
    entity: "5th JD Behavioral Lab",
    address: "111 Lakeside Drive, Madison, Wisconsin-53703",
  },
  {
    entity: "14th Judicial Lab Services",
    address: "222 River Road, Austin, Texas-73301",
  },
  {
    entity: "20th District Drug Testing Lab",
    address: "333 Highland Blvd, Denver, Colorado-80203",
  },
];
