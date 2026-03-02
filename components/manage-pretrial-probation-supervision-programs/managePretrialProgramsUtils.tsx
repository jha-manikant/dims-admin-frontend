import { Column } from "@/components/common/data-table/types";
import IconButton from "@/components/common/IconButton";
import { PencilIcon } from "lucide-react";

export const handleAddPretrialProgram = () => {
  return null;
};

export const createPretrialProgramsColumns = (
  onAction: (action: string, row: unknown) => void
): Column<unknown>[] => [
  {
    key: "entity",
    header: "Entity",
    sortable: true,
    searchable: true,
    minWidth: "300px",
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

export const pretrialProgramsDummyData = [
  {
    entity: "12th JD Twelfth Judicial District Court",
    address: "1000 New York Avenue, Alamogordo, NM-88310",
  },
  {
    entity: "12th Judicial District Court",
    address: "1000 New York Ave, Alamogordo, New Mexico-88310",
  },
  {
    entity: "2ND JD Probation - Demo",
    address: "Test, NM, New Mexico-12345",
  },
  {
    entity: "3rd JD Dona Ana Magistrate Court",
    address: "110 Calle de Alegra, Las Cruces, NM-88005",
  },
  {
    entity: "5th Judicial District Probation Office",
    address: "400 Main Street, Roswell, NM-88201",
  },
  {
    entity: "6th JD Supervision Services",
    address: "220 Court Avenue, Carlsbad, NM-88220",
  },
  {
    entity: "7th Judicial District Probation",
    address: "150 Justice Drive, Truth or Consequences, NM-87901",
  },
  {
    entity: "8th JD Community Corrections",
    address: "75 North Plaza, Las Vegas, NM-87701",
  },
  {
    entity: "9th JD Adult Probation",
    address: "900 Central Ave, Clovis, NM-88101",
  },
  {
    entity: "10th Judicial District Supervision",
    address: "500 Grant Street, Tucumcari, NM-88401",
  },
];
