import { Column } from "@/components/common/data-table/types";
import FormSelect from "@/components/common/form/FormSelect";
import StatusChip from "@/components/common/StatusChip";

export const MAPPING_FILE_ACCEPT = ".xlsx,.xls";

export interface MappingFileMeta {
  name: string;
  /** ISO timestamp; rendered via `formatTemplateDate`. */
  uploadedOn: string;
  uploadedBy: string;
}

export interface ValueMappingRow {
  id: string;
  /** DIMS static dropdown field this value maps into. */
  dimsField: string;
  sourceFile: string;
  sourceColumn: string;
  /** Raw value found in the source file. */
  sourceValue: string;
  /** Chosen DIMS dropdown value; empty when still unmapped. */
  dimsValue?: string;
}

export interface MappingSummary {
  staticFields: number;
  totalValues: number;
  mapped: number;
  unmapped: number;
  errors: number;
}

/** Returns `true` for Excel file names (.xlsx / .xls). */
export function isExcelFile(name: string): boolean {
  const ext = name.split(".").pop()?.toLowerCase();
  return ext === "xlsx" || ext === "xls";
}

// Allowed DIMS dropdown values per static field. These are the non-editable
// dropdowns a mapping file resolves source values into.
const DIMS_VALUE_OPTIONS: Record<string, string[]> = {
  Gender: ["Male", "Female", "Other"],
  Race: [
    "White",
    "Black or African American",
    "Asian",
    "American Indian or Alaska Native",
    "Native Hawaiian or Other Pacific Islander",
    "Other",
  ],
  Ethnicity: ["Hispanic or Latino", "Not Hispanic or Latino"],
  "Yes/No/Other": ["Yes", "No", "Other"],
};

/** DIMS dropdown options for a field, in `{label,value}` form for `FormSelect`. */
export function getDimsValueOptions(
  field: string
): { label: string; value: string }[] {
  return (DIMS_VALUE_OPTIONS[field] ?? []).map((v) => ({ label: v, value: v }));
}

/** Derives the at-a-glance summary from the current mapping rows. */
export function computeMappingSummary(rows: ValueMappingRow[]): MappingSummary {
  const totalValues = rows.length;
  const mapped = rows.filter((r) => !!r.dimsValue).length;
  const unmapped = totalValues - mapped;
  const staticFields = new Set(rows.map((r) => r.dimsField)).size;
  // An unmapped value is also a blocking error for Save Template.
  return { staticFields, totalValues, mapped, unmapped, errors: unmapped };
}

// ─── Two-line column header ─────────────────────────────────────────────────────

function headerWithSub(title: string, sub: string) {
  return (
    <div className="flex flex-col leading-tight">
      <span className="font-semibold text-dims-text-dark">{title}</span>
      <span className="text-[11px] font-normal text-gray-400">{sub}</span>
    </div>
  );
}

// ─── Columns ────────────────────────────────────────────────────────────────────

export const createValueMappingColumns = (
  onValueChange: (rowId: string, value: string) => void
): Column<Record<string, unknown>>[] => {
  const columns: Column<ValueMappingRow>[] = [
    {
      key: "dimsField",
      header: headerWithSub("DIMS Static Field", "Target"),
      minWidth: "160px",
    },
    {
      key: "sourceFile",
      header: headerWithSub("Source File", "Origin"),
      minWidth: "170px",
    },
    {
      key: "sourceColumn",
      header: headerWithSub("Source Column", "Origin"),
      minWidth: "150px",
    },
    {
      key: "sourceValue",
      header: headerWithSub("Source Value", "Raw Value from Source"),
      minWidth: "160px",
    },
    {
      key: "dimsValue",
      header: headerWithSub("DIMS Value", "Map to DIMS Dropdown"),
      minWidth: "220px",
      render: (_value, row) => (
        <FormSelect
          options={getDimsValueOptions(row.dimsField)}
          value={row.dimsValue}
          onValueChange={(value) => onValueChange(row.id, value)}
          placeholder="Select DIMS value"
        />
      ),
    },
    {
      key: "status",
      header: "Status",
      minWidth: "120px",
      render: (_value, row) =>
        row.dimsValue ? (
          <StatusChip label="Mapped" color="green" />
        ) : (
          <StatusChip label="Unmapped" color="yellow" />
        ),
    },
    {
      key: "remarks",
      header: "Remarks",
      minWidth: "160px",
      render: (_value, row) =>
        row.dimsValue ? (
          <span className="text-gray-400">—</span>
        ) : (
          <span className="text-xs font-medium text-dims-red">
            Please select a value
          </span>
        ),
    },
  ];

  return columns as unknown as Column<Record<string, unknown>>[];
};

// ─── Seed data (mirrors the design) ─────────────────────────────────────────────

export const seedMappingFile: MappingFileMeta = {
  name: "DIMS_Static_Dropdown_Mapping.xlsx",
  uploadedOn: "2026-05-20T10:35:00",
  uploadedBy: "Bhavika Negi",
};

export const seedValueMappingRows: ValueMappingRow[] = [
  { id: "v1", dimsField: "Gender", sourceFile: "participants.csv", sourceColumn: "gender", sourceValue: "F", dimsValue: "Female" },
  { id: "v2", dimsField: "Gender", sourceFile: "participants.csv", sourceColumn: "gender", sourceValue: "M", dimsValue: "Male" },
  { id: "v3", dimsField: "Race", sourceFile: "participants.csv", sourceColumn: "race", sourceValue: "African American", dimsValue: "Black or African American" },
  { id: "v4", dimsField: "Race", sourceFile: "participants.csv", sourceColumn: "race", sourceValue: "Native Amer.", dimsValue: "" },
  { id: "v5", dimsField: "Ethnicity", sourceFile: "participants.csv", sourceColumn: "ethnicity", sourceValue: "Hispanic", dimsValue: "Hispanic or Latino" },
  { id: "v6", dimsField: "Yes/No/Other", sourceFile: "yesno_other.csv", sourceColumn: "consent", sourceValue: "Yes", dimsValue: "Yes" },
  { id: "v7", dimsField: "Yes/No/Other", sourceFile: "yesno_other.csv", sourceColumn: "consent", sourceValue: "No", dimsValue: "No" },
  { id: "v8", dimsField: "Yes/No/Other", sourceFile: "yesno_other.csv", sourceColumn: "consent", sourceValue: "Other", dimsValue: "Other" },
];
