import { Column } from "@/components/common/data-table/types";
import IconButton from "@/components/common/IconButton";
import { GavelIcon, PencilIcon, Trash2Icon } from "lucide-react";

export const handleAddCourt = () => {
  return null;
};

export const createTreatmentCourtsColumns = (
  onAction: (action: string, row: unknown) => void
): Column<unknown>[] => [
  {
    key: "courtName",
    header: "Court Name",
    sortable: true,
    searchable: true,
    minWidth: "300px",
  },
  {
    key: "address",
    header: "Address",
    sortable: true,
    searchable: true,
    minWidth: "200px",
  },
  {
    key: "activeSettings",
    header: "Active Settings",
    sortable: false,
    searchable: false,
    minWidth: "200px",
  },
  {
    key: "actions",
    header: "Actions",
    sortable: false,
    searchable: false,
    width: "144px",
    minWidth: "144px",
    render: (_value: unknown, row: unknown) => {
      return (
        <div className="flex items-center gap-2">
          <IconButton
            icon={GavelIcon}
            iconSize={16}
            aria-label="Map Judge(s)"
            className="text-primary"
            onClick={() => onAction("map-judge", row)}
          />
          <IconButton
            icon={PencilIcon}
            iconSize={16}
            aria-label="Edit Court"
            className="text-primary"
            onClick={() => onAction("edit", row)}
          />
          <IconButton
            icon={Trash2Icon}
            iconSize={16}
            aria-label="Delete Court"
            className="text-[#F7413B]"
            onClick={() => onAction("delete", row)}
          />
        </div>
      );
    },
  },
];

export const treatmentCourtsDummyData = [
  {
    courtName: "1st JD Adult Treatment Court - Rio Arriba, NM",
    address: "New Mexico",
    activeSettings: "APP, UID1",
  },
  {
    courtName: "1st JD Drug Court - Santa Fe, NM",
    address: "New Mexico",
    activeSettings: "APP, UID1, UID2",
  },
  {
    courtName: "1st JD DWI Treatment Court - Santa Fe Magistrate, NM",
    address: "New Mexico",
    activeSettings: "APP, UID1, UID2",
  },
  {
    courtName: "1st JD Mental Health Treatment Court - Santa Fe, NM",
    address: "New Mexico",
    activeSettings: "APP, UID1, UID2",
  },
  {
    courtName: "1st Judicial Behavioral Health Court, MT",
    address: "Montana",
    activeSettings: "APP",
  },
  {
    courtName: "1st Judicial Demo Court",
    address: "Virginia",
    activeSettings: "APP, UID1, UID2",
  },
  {
    courtName: "2nd JD Drug Court - Albuquerque, NM",
    address: "New Mexico",
    activeSettings: "APP, UID1",
  },
  {
    courtName: "2nd JD Mental Health Court - Albuquerque, NM",
    address: "New Mexico",
    activeSettings: "APP",
  },
  {
    courtName: "3rd JD Adult Treatment Court - Las Cruces, NM",
    address: "New Mexico",
    activeSettings: "APP, UID2",
  },
  {
    courtName: "4th JD DWI Court - Gallup, NM",
    address: "New Mexico",
    activeSettings: "APP, UID1",
  },
];
