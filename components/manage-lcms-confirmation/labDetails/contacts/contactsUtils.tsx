import { Column } from "@/components/common/data-table/types";
import IconButton from "@/components/common/IconButton";
import { PencilIcon, Trash2Icon } from "lucide-react";

export interface Contact {
  id: string;
  firstName: string;
  lastName: string;
  telephoneNumber: string;
  email: string;
  contactType: string;
  notes: string;
}

export const createContactsColumns = (
  onAction: (action: string, row: Contact) => void
): Column<Contact>[] => [
  {
    key: "firstName",
    header: "First Name",
    sortable: true,
    searchable: true,
    minWidth: "150px",
  },
  {
    key: "lastName",
    header: "Last Name",
    sortable: true,
    searchable: true,
    minWidth: "150px",
  },
  {
    key: "telephoneNumber",
    header: "Telephone Number",
    sortable: true,
    searchable: true,
    minWidth: "180px",
  },
  {
    key: "email",
    header: "Email",
    sortable: true,
    searchable: true,
    minWidth: "200px",
  },
  {
    key: "contactType",
    header: "Contact Type",
    sortable: true,
    searchable: true,
    minWidth: "150px",
  },
  {
    key: "actions",
    header: "Actions",
    sortable: false,
    searchable: false,
    width: "120px",
    minWidth: "120px",
    render: (_value, row) => (
      <div className="flex items-center justify-center gap-2">
        <IconButton
          icon={PencilIcon}
          iconSize={16}
          tooltip="Edit"
          onClick={() => onAction("edit", row)}
        />
        <IconButton
          icon={Trash2Icon}
          iconSize={16}
          tooltip="Delete"
          color="red"
          onClick={() => onAction("delete", row)}
        />
      </div>
    ),
  },
];

export const contactsDummyData: Contact[] = [];
