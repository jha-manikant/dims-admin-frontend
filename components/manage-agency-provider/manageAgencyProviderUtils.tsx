import { Column } from "@/components/common/data-table/types";
import IconButton from "@/components/common/IconButton";
import { PencilIcon } from "lucide-react";

export interface AgencyProvider {
  agencyName: string;
  email: string;
  phone: string;
  courtName: string;
  isMat: string;
}

export interface AgencyProviderColumnPerms {
  canEdit?: boolean;
}

export const createManageAgencyProviderColumns = (
  onAction: (action: string, row: AgencyProvider) => void,
  perms: AgencyProviderColumnPerms = {}
): Column<AgencyProvider>[] => [
  {
    key: "agencyName",
    header: "Agency/Provider Name",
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
    key: "phone",
    header: "Phone",
    sortable: true,
    searchable: true,
    minWidth: "180px",
  },
  {
    key: "courtName",
    header: "Court Name",
    sortable: true,
    searchable: true,
    minWidth: "300px",
  },
  {
    key: "isMat",
    header: "Is MAT",
    sortable: true,
    searchable: false,
    minWidth: "100px",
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
          render: (_value: unknown, row: AgencyProvider) => (
            <div className="flex items-center justify-center">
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
      ] as Column<AgencyProvider>[])
    : []),
];

export const manageAgencyProviderDummyData: AgencyProvider[] = [
  {
    agencyName: "HRDA",
    email: "hrda@test.com",
    phone: "(505) 753-8933",
    courtName: "1st JD Adult Treatment Court - Rio Arriba, NM",
    isMat: "No",
  },
  {
    agencyName: "SFMC",
    email: "sfmc@test.com",
    phone: "(505) 983-6158",
    courtName: "1st JD Adult Treatment Court - Rio Arriba, NM",
    isMat: "Yes",
  },
];
