import { UploadedDataFile } from "@/components/data-transfer-template/dataTransferTemplateUtils";

export interface DataPoint {
  id: string;
  label: string;
  mandatory: boolean;
  /** Column name this data point expects, used to seed an initial mapping. */
  expectedColumn?: string;
}

export interface DataPointSection {
  page: string;
  dataPoints: DataPoint[];
}

export interface DataPointMapping {
  fileId?: string;
  column?: string;
  defaultValue?: string;
}

export type DataPointMappings = Record<string, DataPointMapping>;

// Default DIMS data-point catalog, grouped by page. The catalog is keyed off the
// docket type per the spec; until per-docket catalogs exist, every docket uses
// this default set.
const DEFAULT_SECTIONS: DataPointSection[] = [
  {
    page: "Participant Profile",
    dataPoints: [
      { id: "first_name", label: "First Name", mandatory: true, expectedColumn: "first_name" },
      { id: "last_name", label: "Last Name", mandatory: true, expectedColumn: "last_name" },
      { id: "dob", label: "Date of Birth", mandatory: true, expectedColumn: "dob" },
      { id: "gender", label: "Gender", mandatory: false, expectedColumn: "gender" },
      { id: "race", label: "Race", mandatory: false, expectedColumn: "race" },
      { id: "ethnicity", label: "Ethnicity", mandatory: false, expectedColumn: "ethnicity" },
    ],
  },
  {
    page: "Address Information",
    dataPoints: [
      { id: "address_1", label: "Address Line 1", mandatory: false, expectedColumn: "address1" },
      { id: "address_2", label: "Address Line 2", mandatory: false, expectedColumn: "address2" },
      { id: "city", label: "City", mandatory: false, expectedColumn: "city" },
      { id: "state", label: "State", mandatory: false, expectedColumn: "state" },
      { id: "zip", label: "Zip Code", mandatory: false, expectedColumn: "zip" },
    ],
  },
  {
    page: "Contact Information",
    dataPoints: [
      { id: "phone", label: "Phone", mandatory: false, expectedColumn: "phone" },
      { id: "email", label: "Email", mandatory: false, expectedColumn: "email" },
      { id: "emergency_contact", label: "Emergency Contact", mandatory: false },
    ],
  },
  {
    page: "Supervision Details",
    dataPoints: [
      { id: "case_number", label: "Case Number", mandatory: true, expectedColumn: "case_number" },
      { id: "docket_number", label: "Docket Number", mandatory: false, expectedColumn: "docket_number" },
      { id: "supervision_start", label: "Supervision Start", mandatory: false, expectedColumn: "supervision_start" },
      { id: "supervision_end", label: "Supervision End", mandatory: false, expectedColumn: "supervision_end" },
      { id: "officer", label: "Supervising Officer", mandatory: false, expectedColumn: "officer" },
    ],
  },
];

// Per-docket catalogs can be registered here later; everything falls back to the
// default set for now.
const SECTIONS_BY_DOCKET: Record<string, DataPointSection[]> = {};

/** Returns the data-point sections to display for the given docket type. */
export function getDataPointSections(docketType?: string): DataPointSection[] {
  return (docketType && SECTIONS_BY_DOCKET[docketType]) || DEFAULT_SECTIONS;
}

/**
 * Seeds an initial mapping by matching each data point's expected column to the
 * first uploaded file that contains it. Runtime-uploaded files map the same way.
 */
export function buildInitialMappings(
  sections: DataPointSection[],
  files: UploadedDataFile[]
): DataPointMappings {
  const mappings: DataPointMappings = {};
  for (const section of sections) {
    for (const dp of section.dataPoints) {
      if (!dp.expectedColumn) continue;
      const file = files.find((f) => f.columns.includes(dp.expectedColumn!));
      if (file) mappings[dp.id] = { fileId: file.id, column: dp.expectedColumn };
    }
  }
  return mappings;
}

/** A single row of the exported data dictionary (one per catalog data point). */
export interface DataDictionaryRow {
  page: string;
  dataPoint: string;
  mandatory: string;
  fileName: string;
  columnName: string;
  defaultValue: string;
}

/**
 * Flattens every catalog data point (across all pages) into export rows, resolving
 * each mapping's `fileId` to its file name. Unmapped data points yield blank
 * file/column/default cells so the dictionary stays a complete catalog.
 */
export function buildDataDictionaryRows(
  sections: DataPointSection[],
  mappings: DataPointMappings,
  files: UploadedDataFile[]
): DataDictionaryRow[] {
  const fileNameById = new Map(files.map((f) => [f.id, f.name]));
  const rows: DataDictionaryRow[] = [];
  for (const section of sections) {
    for (const dp of section.dataPoints) {
      const m = mappings[dp.id] ?? {};
      rows.push({
        page: section.page,
        dataPoint: dp.label,
        mandatory: dp.mandatory ? "Yes" : "No",
        fileName: m.fileId ? fileNameById.get(m.fileId) ?? "" : "",
        columnName: m.column ?? "",
        defaultValue: m.defaultValue ?? "",
      });
    }
  }
  return rows;
}

/** Mandatory data points that are not yet fully mapped (missing file or column). */
export function getUnmappedMandatory(
  sections: DataPointSection[],
  mappings: DataPointMappings
): DataPoint[] {
  const unmapped: DataPoint[] = [];
  for (const section of sections) {
    for (const dp of section.dataPoints) {
      if (!dp.mandatory) continue;
      const m = mappings[dp.id];
      if (!m?.fileId || !m?.column) unmapped.push(dp);
    }
  }
  return unmapped;
}
