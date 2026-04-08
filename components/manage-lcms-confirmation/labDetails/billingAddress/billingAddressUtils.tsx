import { Column } from "@/components/common/data-table/types";
import IconButton from "@/components/common/IconButton";
import { PencilIcon, Trash2Icon } from "lucide-react";

export interface BillingAddress {
  id: string;
  billingName: string;
  email: string;
  telephoneNumber: string;
  address1: string;
  address2: string;
  city: string;
  state: string;
  county: string;
  zipCode: string;
}

export const createBillingAddressColumns = (
  onAction: (action: string, row: BillingAddress) => void
): Column<BillingAddress>[] => [
  {
    key: "billingName",
    header: "Billing Name",
    sortable: true,
    searchable: true,
    minWidth: "200px",
  },
  {
    key: "address1",
    header: "Address 1",
    sortable: true,
    searchable: true,
    minWidth: "200px",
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

export const billingAddressDummyData: BillingAddress[] = [];
