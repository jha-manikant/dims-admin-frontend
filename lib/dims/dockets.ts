export interface DocketOption {
  label: string;
  value: string;
}

/**
 * Docket Type options. Static for now — a docket API will replace this list.
 * Shared by the Data Transfer Template wizard (Step 1) and the Map Data Points
 * mapping form so both stay in sync from a single source.
 */
export const DOCKET_OPTIONS: DocketOption[] = [
  { value: "Misdemeanor Probation", label: "Misdemeanor Probation" },
];

/** Resolves a docket value to its display label (empty string if unknown). */
export function resolveDocketName(value: string): string {
  return DOCKET_OPTIONS.find((o) => o.value === value)?.label ?? "";
}
