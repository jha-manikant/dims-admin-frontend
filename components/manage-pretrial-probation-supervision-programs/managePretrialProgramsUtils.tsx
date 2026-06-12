import { Column } from "@/components/common/data-table/types";
import IconButton from "@/components/common/IconButton";
import {
  MODULE_NAMES,
  ModuleValue,
} from "@/components/manage-pretrial-probation-supervision-programs/addEditProgramDrawer/AddEditProgramDrawer";
import { PencilIcon } from "lucide-react";

export interface PretrialProgram {
  id: number;
  entityName: string;
  contactPhone: string;
  email: string;
  address: string;
  city: string;
  state: string;
  zipcode: string;
  website: string;
  modules: ModuleValue[];
}

export interface PretrialProgramsColumnPerms {
  canEdit?: boolean;
}

export const createPretrialProgramsColumns = (
  onAction: (action: string, row: PretrialProgram) => void,
  perms: PretrialProgramsColumnPerms = {}
): Column<PretrialProgram>[] => [
  {
    key: "entityName",
    header: "Entity",
    sortable: true,
    searchable: true,
    minWidth: "300px",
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
      ] as Column<PretrialProgram>[])
    : []),
];

// ─── Helpers ──────────────────────────────────────────────────────────────────

const makeModules = (enabled: string[]): ModuleValue[] =>
  MODULE_NAMES.map((name) => ({
    name,
    enabled: enabled.includes(name),
    aliasQuickBooks: "",
    billingStatus: "",
    groupId: "",
    customLabel: "",
  }));

// ─── Dummy data ───────────────────────────────────────────────────────────────

export const pretrialProgramsDummyData: PretrialProgram[] = [
  {
    id: 1,
    entityName: "12th JD Twelfth Judicial District Court",
    contactPhone: "575-437-0000",
    email: "12thjd@courts.nm.gov",
    address: "1000 New York Avenue",
    city: "Alamogordo",
    state: "NM",
    zipcode: "88310",
    website: "",
    modules: makeModules(["Pretrial", "Supervision"]),
  },
  {
    id: 2,
    entityName: "12th Judicial District Court",
    contactPhone: "575-437-1234",
    email: "12jdc@courts.nm.gov",
    address: "1000 New York Ave",
    city: "Alamogordo",
    state: "NM",
    zipcode: "88310",
    website: "",
    modules: makeModules(["Pretrial"]),
  },
  {
    id: 3,
    entityName: "2ND JD Probation - Demo",
    contactPhone: "",
    email: "",
    address: "Test",
    city: "Albuquerque",
    state: "NM",
    zipcode: "12345",
    website: "",
    modules: makeModules(["Supervision", "Misdemeanor Probation"]),
  },
  {
    id: 4,
    entityName: "3rd JD Dona Ana Magistrate Court",
    contactPhone: "575-523-8200",
    email: "3rdjd@courts.nm.gov",
    address: "110 Calle de Alegra",
    city: "Las Cruces",
    state: "NM",
    zipcode: "88005",
    website: "",
    modules: makeModules(["Pretrial", "Community Service", "Supervision"]),
  },
  {
    id: 5,
    entityName: "5th Judicial District Probation Office",
    contactPhone: "575-624-6600",
    email: "",
    address: "400 Main Street",
    city: "Roswell",
    state: "NM",
    zipcode: "88201",
    website: "",
    modules: makeModules(["Misdemeanor Probation", "Supervision"]),
  },
  {
    id: 6,
    entityName: "6th JD Supervision Services",
    contactPhone: "575-885-3344",
    email: "",
    address: "220 Court Avenue",
    city: "Carlsbad",
    state: "NM",
    zipcode: "88220",
    website: "",
    modules: makeModules(["Supervision"]),
  },
  {
    id: 7,
    entityName: "7th Judicial District Probation",
    contactPhone: "575-894-2255",
    email: "",
    address: "150 Justice Drive",
    city: "Truth or Consequences",
    state: "NM",
    zipcode: "87901",
    website: "",
    modules: makeModules(["Pretrial", "Misdemeanor Probation"]),
  },
  {
    id: 8,
    entityName: "8th JD Community Corrections",
    contactPhone: "505-454-1100",
    email: "",
    address: "75 North Plaza",
    city: "Las Vegas",
    state: "NM",
    zipcode: "87701",
    website: "",
    modules: makeModules(["Community Service", "Bridges"]),
  },
  {
    id: 9,
    entityName: "9th JD Adult Probation",
    contactPhone: "575-762-6300",
    email: "",
    address: "900 Central Ave",
    city: "Clovis",
    state: "NM",
    zipcode: "88101",
    website: "",
    modules: makeModules(["Misdemeanor Probation"]),
  },
  {
    id: 10,
    entityName: "10th Judicial District Supervision",
    contactPhone: "575-461-2525",
    email: "",
    address: "500 Grant Street",
    city: "Tucumcari",
    state: "NM",
    zipcode: "88401",
    website: "",
    modules: makeModules(["Supervision", "New Mexico Navigator"]),
  },
];
