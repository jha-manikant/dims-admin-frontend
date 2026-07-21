import type { DropdownRef } from "./types";

// ─── Domain model ────────────────────────────────────────────────────────────
// A "data-point mapping" is a per-docket, named definition of the pages and data
// points that a Data Transfer Template maps its uploaded files onto. It is
// persisted via the backend API (lib/api/dataPointMappings.ts + the react-query
// hooks in lib/dims/useDataPointMappingsApi.ts) and consumed by both the Map Data
// Points page and Data Transfer Template Steps 3 & 4.

export interface MappingDataPoint {
  id: string;
  /** Human-readable name shown to the user, e.g. "First Name". */
  legibleName: string;
  /** Destination DB column, e.g. "first_name". */
  dbColumnName: string;
  mandatory: boolean;
  isDropdown: boolean;
  /** Present only when `isDropdown` — the reference to a DIMS dropdown definition. */
  dropdown?: DropdownRef;
}

export interface MappingPage {
  id: string;
  pageName: string;
  dataPoints: MappingDataPoint[];
}

/** A saved mapping — the row shown in the Map Data Points table / store item. */
export interface DataPointMappingEntity {
  id: string;
  mappingName: string;
  /** Docket value (see lib/dims/dockets). */
  docketType: string;
  /** Docket display name, resolved on select. */
  docketName: string;
  pages: MappingPage[];
  /** ISO timestamp. */
  createdOn: string;
  createdBy: string;
}

/** Summary row for the Map Data Points list table (no nested pages tree). */
export interface DataPointMappingSummary {
  id: string;
  mappingName: string;
  docketType: string;
  docketName: string;
  pageCount: number;
  dataPointCount: number;
  /** ISO timestamp. */
  createdOn: string;
  createdBy: string;
}

/** Create/update request body — the mapping minus server-owned ids/audit fields. */
export interface MappingBody {
  mappingName: string;
  docketType: string;
  docketName?: string;
  pages: MappingPageBody[];
}

export interface MappingPageBody {
  pageName: string;
  dataPoints: MappingDataPointBody[];
}

export interface MappingDataPointBody {
  legibleName: string;
  dbColumnName: string;
  mandatory: boolean;
  isDropdown: boolean;
  dropdown?: DropdownRef;
}

/** What the Add/Edit Mapping drawer's single react-hook-form instance holds. */
export interface MappingFormValues {
  /** The record id when editing (the drawer tracks identity via its `mappingId` prop). */
  id?: string;
  mappingName: string;
  docketType: string;
  docketName: string;
  pages: MappingPage[];
}

/** A dropdown-bearing field a Step-4 value-mapping row can target. */
export interface DocketDropdownField {
  dropdownId: string;
  label: string;
  dropdownKey: string;
  dbColumnName: string;
}

/**
 * Enumerates the distinct dropdown-bearing fields across the given mappings —
 * the "DIMS Fields" a Data Transfer Template Step-4 row can map into. Deduped by
 * `dropdownId`; labelled by the data point's legible name (falling back to the
 * dropdown's own label). Pass `getMappingsForDocket(docket)` to scope by docket.
 */
export function getDocketDropdownFields(
  mappings: DataPointMappingEntity[]
): DocketDropdownField[] {
  const byId = new Map<string, DocketDropdownField>();
  for (const mapping of mappings) {
    for (const page of mapping.pages) {
      for (const dp of page.dataPoints) {
        if (!dp.isDropdown || !dp.dropdown) continue;
        if (byId.has(dp.dropdown.dropdownId)) continue;
        byId.set(dp.dropdown.dropdownId, {
          dropdownId: dp.dropdown.dropdownId,
          label: dp.legibleName || dp.dropdown.label,
          dropdownKey: dp.dropdown.dropdownKey,
          dbColumnName: dp.dbColumnName,
        });
      }
    }
  }
  return [...byId.values()];
}

// ─── Factories ───────────────────────────────────────────────────────────────

export function emptyDataPoint(): MappingDataPoint {
  return {
    id: crypto.randomUUID(),
    legibleName: "",
    dbColumnName: "",
    mandatory: false,
    isDropdown: false,
  };
}

export function emptyPage(): MappingPage {
  return {
    id: crypto.randomUUID(),
    pageName: "",
    dataPoints: [emptyDataPoint()],
  };
}

export function emptyMappingForm(): MappingFormValues {
  return {
    mappingName: "",
    docketType: "",
    docketName: "",
    pages: [emptyPage()],
  };
}

// ─── Mappers (entity ⇄ form) ─────────────────────────────────────────────────

/**
 * Seeds the edit form from a saved entity. Deep-clones pages/dataPoints/dropdown
 * so react-hook-form edits never mutate the stored record.
 */
export function toFormValues(entity: DataPointMappingEntity): MappingFormValues {
  return {
    id: entity.id,
    mappingName: entity.mappingName,
    docketType: entity.docketType,
    docketName: entity.docketName,
    pages: entity.pages.map((page) => ({
      id: page.id,
      pageName: page.pageName,
      dataPoints: page.dataPoints.map((dp) => ({
        ...dp,
        dropdown: dp.dropdown ? { ...dp.dropdown } : undefined,
      })),
    })),
  };
}

/**
 * Builds the API create/update body from form values — trims text and strips
 * `dropdown` from non-dropdown data points. Omits ids/audit fields (the server
 * assigns ids and owns `createdBy`/timestamps).
 */
export function toMappingBody(values: MappingFormValues): MappingBody {
  return {
    mappingName: values.mappingName.trim(),
    docketType: values.docketType,
    docketName: values.docketName || undefined,
    pages: values.pages.map((page) => ({
      pageName: page.pageName.trim(),
      dataPoints: page.dataPoints.map((dp) => ({
        legibleName: dp.legibleName.trim(),
        dbColumnName: dp.dbColumnName.trim(),
        mandatory: dp.mandatory,
        isDropdown: dp.isDropdown,
        dropdown: dp.isDropdown ? dp.dropdown : undefined,
      })),
    })),
  };
}

/**
 * Cross-field/array validation react-hook-form can't express as field rules
 * (there's no native array-length rule). Returns the first problem message, or
 * `null` when the shape is valid. Run in the drawer's submit handler.
 */
export function validateMappingArrays(values: MappingFormValues): string | null {
  if (values.pages.length === 0) return "Add at least one page.";
  for (const page of values.pages) {
    if (page.dataPoints.length === 0) {
      return `Add at least one data point to "${page.pageName.trim() || "the page"}".`;
    }
  }
  return null;
}
