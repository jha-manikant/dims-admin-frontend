import { Column } from "@/components/common/data-table/types";
import IconButton from "@/components/common/IconButton";
import { PencilIcon } from "lucide-react";

export interface ManageLab {
  id: number;
  entityName: string;
  entityDescription?: string;
  contactPhone?: string;
  email?: string;
  address: string;
  city: string;
  state: string;
  zipcode: string;
  website?: string;
  entityType: string;
  cliaId?: string;
  labDirectorName?: string;
  fax?: string;
  lic?: string;
  aliasQuickBooks?: string;
  billingStatus?: string;
  groupId?: string;
}

export interface ManageLabsColumnPerms {
  canEdit?: boolean;
}

export const createManageLabsColumns = (
  onAction: (action: string, row: ManageLab) => void,
  perms: ManageLabsColumnPerms = {}
): Column<ManageLab>[] => [
  {
    key: "entityName",
    header: "Entity",
    sortable: true,
    searchable: true,
    minWidth: "250px",
    render: (_value, row) => row.entityName,
  },
  {
    key: "address",
    header: "Address",
    sortable: true,
    searchable: true,
    minWidth: "350px",
    render: (_value, row) =>
      `${row.address}, ${row.city}, ${row.state} ${row.zipcode}`,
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
          render: (_value, row) => (
            <div className="flex items-center justify-center">
              <IconButton
                icon={PencilIcon}
                iconSize={16}
                aria-label="Edit"
                onClick={() => onAction("edit", row)}
              />
            </div>
          ),
        },
      ] as Column<ManageLab>[])
    : []),
];

export const manageLabsDummyData: ManageLab[] = [
  {
    id: 1,
    entityName: "11th JD",
    address: "285 South Boardman Suite C",
    city: "Gallup",
    state: "NM",
    zipcode: "87301",
    entityType: "Judicial District",
    billingStatus: "Active",
  },
  {
    id: 2,
    entityName: "11th JD DWI REACT",
    address: "285 South Boardman Suite C",
    city: "Gallup",
    state: "NM",
    zipcode: "87301",
    entityType: "Drug Testing Center",
    billingStatus: "Active",
  },
  {
    id: 3,
    entityName: "19th Judicial District Court Drug Lab",
    address: "300 North Blvd Suite 3501",
    city: "Baton Rouge",
    state: "LA",
    zipcode: "70801",
    entityType: "Judicial District",
    billingStatus: "Active",
  },
  {
    id: 4,
    entityName: "26th JDC Drug Court Lab",
    address: "3022 Old Minden Road Suite 218",
    city: "Bossier City",
    state: "LA",
    zipcode: "71112",
    entityType: "Drug Testing Center",
    billingStatus: "Inactive",
  },
  {
    id: 5,
    entityName: "8th Judicial District Lab",
    address: "123 Court Street",
    city: "Las Vegas",
    state: "NV",
    zipcode: "89101",
    entityType: "Laboratory",
    billingStatus: "Active",
  },
  {
    id: 6,
    entityName: "3rd District Court Lab",
    address: "456 Main Street",
    city: "Santa Fe",
    state: "NM",
    zipcode: "87501",
    entityType: "Laboratory",
    billingStatus: "Active",
  },
  {
    id: 7,
    entityName: "2nd Judicial Drug Lab",
    address: "789 Central Ave",
    city: "Albuquerque",
    state: "NM",
    zipcode: "87102",
    entityType: "Drug Testing Center",
    billingStatus: "Pending",
  },
  {
    id: 8,
    entityName: "5th JD Behavioral Lab",
    address: "111 Lakeside Drive",
    city: "Madison",
    state: "WI",
    zipcode: "53703",
    entityType: "Rehabilitation Center",
    billingStatus: "Active",
  },
  {
    id: 9,
    entityName: "14th Judicial Lab Services",
    address: "222 River Road",
    city: "Austin",
    state: "TX",
    zipcode: "73301",
    entityType: "Laboratory",
    billingStatus: "Active",
  },
  {
    id: 10,
    entityName: "20th District Drug Testing Lab",
    address: "333 Highland Blvd",
    city: "Denver",
    state: "CO",
    zipcode: "80203",
    entityType: "Drug Testing Center",
    billingStatus: "Inactive",
  },
];
