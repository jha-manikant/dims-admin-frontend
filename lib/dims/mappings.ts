import type { DropdownRef } from "./types";

// ─── Domain model ────────────────────────────────────────────────────────────
// A "data-point mapping" is a per-docket, named definition of the pages and data
// points that a Data Transfer Template maps its uploaded files onto. It is owned
// by the cross-route mappings store (contexts/DataPointMappingsContext) and
// consumed by both the Map Data Points page and Data Transfer Template Step 3.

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

/** What the Add/Edit Mapping drawer's single react-hook-form instance holds. */
export interface MappingFormValues {
  /** Carried through on edit so `toEntity` can preserve the record's identity. */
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
 * Builds the persisted entity from form values. On edit (`existing`) the id,
 * createdOn and createdBy are preserved. Strips `dropdown` from any data point
 * that is not a dropdown so stale references never persist.
 */
export function toEntity(
  values: MappingFormValues,
  createdBy: string,
  existing?: DataPointMappingEntity
): DataPointMappingEntity {
  return {
    id: values.id ?? existing?.id ?? crypto.randomUUID(),
    mappingName: values.mappingName.trim(),
    docketType: values.docketType,
    docketName: values.docketName,
    pages: values.pages.map((page) => ({
      id: page.id,
      pageName: page.pageName.trim(),
      dataPoints: page.dataPoints.map((dp) => ({
        id: dp.id,
        legibleName: dp.legibleName.trim(),
        dbColumnName: dp.dbColumnName.trim(),
        mandatory: dp.mandatory,
        isDropdown: dp.isDropdown,
        dropdown: dp.isDropdown ? dp.dropdown : undefined,
      })),
    })),
    createdOn: existing?.createdOn ?? new Date().toISOString(),
    createdBy: existing?.createdBy ?? createdBy,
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

// ─── Dummy seed ──────────────────────────────────────────────────────────────
// Stable string ids (not random) so the seed is deterministic across SSR/hydrate.
// Includes a "Misdemeanor Probation" mapping so Data Transfer Template Step 3
// has something to render out of the box, with a couple of dropdown data points.

export const mappingsDummyData: DataPointMappingEntity[] = [
  {
    id: "seed-mapping-1",
    mappingName: "Participant Import Mapping",
    docketType: "Misdemeanor Probation",
    docketName: "Misdemeanor Probation",
    createdOn: "2026-06-20T10:15:00",
    createdBy: "Bhavika Negi",
    pages: [
      {
        id: "seed-page-1",
        pageName: "Participant Profile",
        dataPoints: [
          { id: "seed-dp-1", legibleName: "First Name", dbColumnName: "first_name", mandatory: true, isDropdown: false },
          { id: "seed-dp-2", legibleName: "Last Name", dbColumnName: "last_name", mandatory: true, isDropdown: false },
          { id: "seed-dp-3", legibleName: "Date of Birth", dbColumnName: "dob", mandatory: true, isDropdown: false },
          {
            id: "seed-dp-4",
            legibleName: "Gender",
            dbColumnName: "gender",
            mandatory: false,
            isDropdown: true,
            dropdown: {
              dropdownId: "ddf_participant_gender",
              moduleId: "participant",
              moduleName: "Participant",
              dropdownKey: "gender",
              label: "Gender",
              capturedAt: "2026-06-20T10:15:00.000Z",
            },
          },
        ],
      },
      {
        id: "seed-page-2",
        pageName: "Supervision Details",
        dataPoints: [
          { id: "seed-dp-5", legibleName: "Case Number", dbColumnName: "case_number", mandatory: true, isDropdown: false },
          {
            id: "seed-dp-6",
            legibleName: "Supervision Status",
            dbColumnName: "supervision_status",
            mandatory: false,
            isDropdown: true,
            dropdown: {
              dropdownId: "ddf_probation_status",
              moduleId: "probation",
              moduleName: "Probation",
              dropdownKey: "status",
              label: "Supervision Status",
              capturedAt: "2026-06-20T10:15:00.000Z",
            },
          },
        ],
      },
    ],
  },
];
