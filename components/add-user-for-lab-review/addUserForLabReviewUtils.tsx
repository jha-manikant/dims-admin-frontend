import { Column } from "@/components/common/data-table/types";
import IconButton from "@/components/common/IconButton";
import { Switch } from "@/components/ui/switch";
import { PencilIcon } from "lucide-react";
import type { UserRole } from "./addEditUserDrawer/AddEditUserDrawer";

export interface LabReviewUser {
  id: number;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  role: UserRole;
  isActive: boolean;
  address?: string;
  postalCode?: string;
  city?: string;
  state?: string;
}

export interface LabReviewUsersColumnPerms {
  canEdit?: boolean;
}

export const createLabReviewUsersColumns = (
  onAction: (action: string, row: LabReviewUser) => void,
  perms: LabReviewUsersColumnPerms = {}
): Column<LabReviewUser>[] => [
  {
    key: "fullName",
    header: "Name",
    sortable: true,
    searchable: true,
    render: (_value, row) => `${row.firstName} ${row.lastName}`,
  },
  {
    key: "email",
    header: "Email",
    sortable: true,
    searchable: true,
    render: (_value, row) => row.email,
  },
  {
    key: "phone",
    header: "Contact No.",
    sortable: true,
    searchable: true,
    render: (_value, row) => row.phone,
  },
  {
    key: "role",
    header: "Role",
    sortable: true,
    searchable: true,
    width: "120px",
    minWidth: "120px",
    render: (_value, row) => row.role,
  },
  {
    key: "status",
    header: "Status",
    sortable: false,
    searchable: false,
    width: "120px",
    minWidth: "120px",
    render: (_value, row) => (
      <Switch
        checked={row.isActive}
        disabled={!perms.canEdit}
        onCheckedChange={() => onAction("toggle-status", row)}
      />
    ),
  },
  ...(perms.canEdit
    ? ([
        {
          key: "actions",
          header: "Actions",
          sortable: false,
          searchable: false,
          width: "120px",
          minWidth: "120px",
          render: (_value, row) => (
            <div className="flex items-center gap-2">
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
      ] as Column<LabReviewUser>[])
    : []),
];

export const labReveiwUsersDummyData: LabReviewUser[] = [
  {
    id: 1,
    firstName: "John",
    lastName: "Doe",
    email: "johndoe@email.com",
    phone: "123-456-7890",
    role: "Admin",
    isActive: true,
    address: "123 Main St",
    city: "New York",
    state: "NY",
    postalCode: "10001",
  },
  {
    id: 2,
    firstName: "Jane",
    lastName: "Smith",
    email: "janesmith@email.com",
    phone: "234-567-8901",
    role: "Staff",
    isActive: false,
    address: "456 Oak Ave",
    city: "Los Angeles",
    state: "CA",
    postalCode: "90001",
  },
  {
    id: 3,
    firstName: "Michael",
    lastName: "Johnson",
    email: "michaeljohnson@email.com",
    phone: "345-678-9012",
    role: "Staff",
    isActive: true,
    address: "789 Pine Rd",
    city: "Chicago",
    state: "IL",
    postalCode: "60601",
  },
  {
    id: 4,
    firstName: "Emily",
    lastName: "Davis",
    email: "emilydavis@email.com",
    phone: "456-789-0123",
    role: "Admin",
    isActive: true,
    address: "321 Elm St",
    city: "Houston",
    state: "TX",
    postalCode: "77001",
  },
  {
    id: 5,
    firstName: "David",
    lastName: "Wilson",
    email: "davidwilson@email.com",
    phone: "567-890-1234",
    role: "Staff",
    isActive: false,
    address: "654 Maple Dr",
    city: "Phoenix",
    state: "AZ",
    postalCode: "85001",
  },
  {
    id: 6,
    firstName: "Sophia",
    lastName: "Martinez",
    email: "sophiamartinez@email.com",
    phone: "678-901-2345",
    role: "Staff",
    isActive: true,
    address: "987 Cedar Ln",
    city: "Philadelphia",
    state: "PA",
    postalCode: "19101",
  },
  {
    id: 7,
    firstName: "James",
    lastName: "Anderson",
    email: "jamesanderson@email.com",
    phone: "789-012-3456",
    role: "Admin",
    isActive: true,
    address: "147 Birch Blvd",
    city: "San Antonio",
    state: "TX",
    postalCode: "78201",
  },
  {
    id: 8,
    firstName: "Olivia",
    lastName: "Thomas",
    email: "oliviathomas@email.com",
    phone: "890-123-4567",
    role: "Staff",
    isActive: false,
    address: "258 Spruce Way",
    city: "San Diego",
    state: "CA",
    postalCode: "92101",
  },
  {
    id: 9,
    firstName: "William",
    lastName: "Taylor",
    email: "williamtaylor@email.com",
    phone: "901-234-5678",
    role: "Staff",
    isActive: true,
    address: "369 Willow Ct",
    city: "Dallas",
    state: "TX",
    postalCode: "75201",
  },
  {
    id: 10,
    firstName: "Ava",
    lastName: "Brown",
    email: "avabrown@email.com",
    phone: "012-345-6789",
    role: "Admin",
    isActive: true,
    address: "741 Ash Ave",
    city: "San Jose",
    state: "CA",
    postalCode: "95101",
  },
];
