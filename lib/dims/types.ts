export type DataPointFieldType = "text" | "dropdown";

/**
 * A dropdown definition returned by the (future) list-dropdowns API — one entry
 * per dropdown that exists across the DIMS modules. Carries no values (those are
 * fetched lazily per id at mapping time), only what the picker needs.
 */
export interface DropdownDefinition {
  /** Opaque, globally-unique, rename-proof id — the authoritative join key. */
  dropdownId: string;
  moduleId: string;
  moduleName: string;
  /** Human key within the module, e.g. "supervision_status". */
  dropdownKey: string;
  /** Display label, e.g. "Supervision Status". */
  label: string;
  /** Number of values, if the API reports it (avoids fetching values to count). */
  valueCount?: number;
}

/** A single option within a dropdown's value set. */
export interface DropdownValue {
  /** Stable machine value written into mapped data (never the label). */
  value: string;
  label: string;
  isActive?: boolean;
  sortOrder?: number;
}

/** The value set for one dropdown, fetched lazily at actual mapping time. */
export interface DropdownValueSet {
  dropdownId: string;
  /** Opaque version marker for cache/drift detection, if the API provides one. */
  version?: string;
  values: DropdownValue[];
}

/**
 * The reference a data point stores when it is a dropdown field.
 *
 * `dropdownId` is authoritative (opaque, globally-unique, rename-proof) so the
 * same human key in two modules resolves unambiguously. The remaining fields are
 * a denormalized snapshot kept for display/resilience — never the source of
 * truth; reconcile against the live definitions by id when needed.
 */
export interface DropdownRef {
  dropdownId: string;
  moduleId: string;
  moduleName: string;
  dropdownKey: string;
  label: string;
  /** ISO timestamp of when the snapshot was captured. */
  capturedAt: string;
}
