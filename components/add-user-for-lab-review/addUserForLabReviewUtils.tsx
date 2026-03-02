import { Column } from "@/components/common/data-table/types";
import { HoverDropdownMenu } from "@/components/common/HoverDropdownMenu";
import IconButton from "@/components/common/IconButton";
import { EllipsisIcon } from "lucide-react";

export const handleAddLabReviewUser = () => {
  return null;
};

export const createLabReviewUsersColumns = (
  onAction: (action: string, row: unknown) => void
): Column<unknown>[] => [
  {
    key: "fullName",
    header: "Name",
    sortable: true,
    searchable: true,
    width: "250px",
    minWidth: "250px",
  },
  {
    key: "email",
    header: "Email",
    sortable: true,
    searchable: true,
    width: "250px",
    minWidth: "250px",
  },
  {
    key: "contactNumber",
    header: "Contact No.",
    sortable: true,
    searchable: true,
    width: "250px",
    minWidth: "250px",
  },
  {
    key: "entityName",
    header: "Entity Name",
    sortable: true,
    searchable: true,
    minWidth: "250px",
  },
  {
    key: "actions",
    header: "Actions",
    sortable: false,
    searchable: false,
    width: "100px",
    minWidth: "100px",
    render: (value: unknown, row: unknown) => {
      return (
        <div className="flex items-center justify-end gap-2">
          <HoverDropdownMenu
            onAction={(action) => onAction(action, row)}
            trigger={
              <IconButton
                icon={EllipsisIcon}
                iconSize={16}
                aria-label="View"
                className="text-primary"
              />
            }
            menuItems={[
              {
                label: "Edit",
                action: "edit",
              },
              {
                label: "Status (Active/Inactive)",
                action: "active-inactive",
                className: "text-[#F7413B]",
              },
            ]}
          />
        </div>
      );
    },
  },
];

export const labReveiwUsersDummyData = [
  {
    fullName: "John Doe",
    email: "johndoe@email.com",
    contactNumber: "123-456-7890",
    entityName: "Entity A",
  },
  {
    fullName: "Jane Smith",
    email: "janesmith@email.com",
    contactNumber: "234-567-8901",
    entityName: "Entity B",
  },
  {
    fullName: "Michael Johnson",
    email: "michaeljohnson@email.com",
    contactNumber: "345-678-9012",
    entityName: "Entity C",
  },
  {
    fullName: "Emily Davis",
    email: "emilydavis@email.com",
    contactNumber: "456-789-0123",
    entityName: "Entity D",
  },
  {
    fullName: "David Wilson",
    email: "davidwilson@email.com",
    contactNumber: "567-890-1234",
    entityName: "Entity E",
  },
  {
    fullName: "Sophia Martinez",
    email: "sophiamartinez@email.com",
    contactNumber: "678-901-2345",
    entityName: "Entity F",
  },
  {
    fullName: "James Anderson",
    email: "jamesanderson@email.com",
    contactNumber: "789-012-3456",
    entityName: "Entity G",
  },
  {
    fullName: "Olivia Thomas",
    email: "oliviathomas@email.com",
    contactNumber: "890-123-4567",
    entityName: "Entity H",
  },
  {
    fullName: "William Taylor",
    email: "williamtaylor@email.com",
    contactNumber: "901-234-5678",
    entityName: "Entity I",
  },
  {
    fullName: "Ava Brown",
    email: "avabrown@email.com",
    contactNumber: "012-345-6789",
    entityName: "Entity J",
  },
];
