import { UploadedDataFile } from "@/components/data-transfer-template/dataTransferTemplateUtils";
import { DataPointMappingEntity } from "@/lib/dims/mappings";
import type { DropdownRef } from "@/lib/dims/types";

export interface DataPoint {
  id: string;
  label: string;
  mandatory: boolean;
  /** Column name this data point expects, used to seed an initial mapping. */
  expectedColumn?: string;
  /** True when the source mapping marked this a dropdown field. */
  isDropdown?: boolean;
  /** Dropdown reference carried from the mapping (for a future value picker). */
  dropdown?: DropdownRef;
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

/**
 * Projects a saved data-point mapping into the Step 3 section view model. The
 * data point ids are the mapping's own UUIDs, so they stay globally unique
 * across pages — the file/column `DataPointMappings` keyed by id and the
 * per-page `CollapsibleSection` keys remain correct.
 */
export function mappingsToSections(
  mapping: DataPointMappingEntity
): DataPointSection[] {
  return mapping.pages.map((page) => ({
    page: page.pageName,
    dataPoints: page.dataPoints.map((dp) => ({
      id: dp.id,
      label: dp.legibleName,
      mandatory: dp.mandatory,
      expectedColumn: dp.dbColumnName || undefined,
      isDropdown: dp.isDropdown,
      dropdown: dp.dropdown,
    })),
  }));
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
