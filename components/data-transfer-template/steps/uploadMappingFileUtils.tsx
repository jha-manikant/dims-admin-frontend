import { Column } from "@/components/common/data-table/types";
import FormComboBox from "@/components/common/form/FormComboBox";
import FormSelect from "@/components/common/form/FormSelect";
import IconButton from "@/components/common/IconButton";
import StatusChip from "@/components/common/StatusChip";
import { DocketDropdownField } from "@/lib/dims/mappings";
import { DropdownDefinition, DropdownValue } from "@/lib/dims/types";
import { Trash2 } from "lucide-react";

export const MAPPING_FILE_ACCEPT = ".xlsx,.xls";

export interface MappingFileMeta {
  id: string;
  name: string;
  /** ISO timestamp; rendered via `formatTemplateDate`. */
  uploadedOn: string;
  uploadedBy: string;
  /** Parsed headers — the source columns ("dropdown column names"). */
  columns: string[];
  /** Parsed distinct values per column — the source values. */
  columnValues: Record<string, string[]>;
}

export interface ValueMappingRow {
  id: string;
  /** The Source File — an uploaded mapping file (also the delete-cascade key). */
  mappingFileId?: string;
  /** A header from that mapping file. */
  sourceColumn?: string;
  /** A value under that column. */
  sourceValue?: string;
  /**
   * Explicit per-row DIMS dropdown selection — used when the source column has no
   * dropdown configured in Map Data Points. When unset, the effective dropdown is
   * auto-resolved from the source column (see {@link getEffectiveDropdownId}).
   */
  dropdownId?: string;
  /** Snapshot label of the chosen DIMS field (for display/export). */
  dimsFieldLabel?: string;
  /** Chosen DIMS dropdown value CODE; empty when still unmapped. */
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

/**
 * Resolves a source column (a mapping-file header) to the DIMS dropdown mapped
 * for that field in Map Data Points — matching by DB column name, then dropdown
 * key, then label (all case-insensitive). Returns the `dropdownId` or undefined.
 */
export function resolveDropdownId(
  sourceColumn: string | undefined,
  dropdownFields: DocketDropdownField[]
): string | undefined {
  if (!sourceColumn) return undefined;
  const col = sourceColumn.trim().toLowerCase();
  const field = dropdownFields.find(
    (f) =>
      f.dbColumnName.trim().toLowerCase() === col ||
      f.dropdownKey.trim().toLowerCase() === col ||
      f.label.trim().toLowerCase() === col
  );
  return field?.dropdownId;
}

/**
 * The dropdown that drives a row's DIMS Value options: an explicit per-row
 * selection wins; otherwise the one auto-resolved from the source column via
 * Map Data Points.
 */
export function getEffectiveDropdownId(
  row: ValueMappingRow,
  dropdownFields: DocketDropdownField[]
): string | undefined {
  return row.dropdownId ?? resolveDropdownId(row.sourceColumn, dropdownFields);
}

/** A fresh blank row (optionally attributed to an uploaded mapping file). */
export function emptyValueMappingRow(mappingFileId?: string): ValueMappingRow {
  return { id: crypto.randomUUID(), mappingFileId };
}

/** Auto-generates one row per (column, distinct value) parsed from a mapping file. */
export function makeRowsForMappingFile(file: MappingFileMeta): ValueMappingRow[] {
  return file.columns.flatMap((column) =>
    (file.columnValues[column] ?? []).map((value) => ({
      id: crypto.randomUUID(),
      mappingFileId: file.id,
      sourceColumn: column,
      sourceValue: value,
    }))
  );
}

/** A row counts as mapped only when file, column, value and DIMS value are set. */
export function isRowMapped(row: ValueMappingRow): boolean {
  return Boolean(
    row.mappingFileId && row.sourceColumn && row.sourceValue && row.dimsValue
  );
}

/** Derives the at-a-glance summary from the current mapping rows. */
export function computeMappingSummary(
  rows: ValueMappingRow[],
  dropdownFields: DocketDropdownField[]
): MappingSummary {
  const totalValues = rows.length;
  const mapped = rows.filter(isRowMapped).length;
  const unmapped = totalValues - mapped;
  const staticFields = new Set(
    rows.map((r) => getEffectiveDropdownId(r, dropdownFields)).filter(Boolean)
  ).size;
  // Any incomplete row is a blocking error for Save Template.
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

const toOptions = (values: string[]) =>
  values.map((v) => ({ label: v, value: v }));

// ─── Columns ────────────────────────────────────────────────────────────────────

export interface ValueMappingColumnsContext {
  /** Uploaded mapping files — drive Source File/Column/Value. */
  mappingFiles: MappingFileMeta[];
  /** Docket's mapped dropdown fields — auto-resolve a source column to its dropdown. */
  dropdownFields: DocketDropdownField[];
  /** Full DIMS dropdown catalog — options for the per-row DIMS Field picker. */
  dropdownDefinitions: DropdownDefinition[];
  /** Prefetched dropdown values by id — drive the DIMS Value select. */
  valuesByDropdownId: Record<string, DropdownValue[]>;
  onRowChange: (rowId: string, patch: Partial<ValueMappingRow>) => void;
  onRemoveRow: (rowId: string) => void;
}

export const createValueMappingColumns = (
  ctx: ValueMappingColumnsContext
): Column<Record<string, unknown>>[] => {
  const {
    mappingFiles,
    dropdownFields,
    dropdownDefinitions,
    valuesByDropdownId,
    onRowChange,
    onRemoveRow,
  } = ctx;

  const fileOptions = mappingFiles.map((f) => ({ value: f.id, label: f.name }));

  const fieldLabel = (d: DropdownDefinition) => `${d.moduleName} — ${d.label}`;
  const fieldOptions = dropdownDefinitions.map((d) => ({
    value: d.dropdownId,
    label: fieldLabel(d),
  }));

  const fileById = (fileId?: string) =>
    mappingFiles.find((f) => f.id === fileId);

  const columnOptions = (fileId?: string) =>
    toOptions(fileById(fileId)?.columns ?? []);

  const valueOptions = (fileId?: string, column?: string) =>
    toOptions((column && fileById(fileId)?.columnValues?.[column]) || []);

  const dimsValueOptions = (dropdownId?: string) =>
    (dropdownId ? valuesByDropdownId[dropdownId] ?? [] : []).map((v) => ({
      value: v.value,
      label: v.label,
    }));

  const columns: Column<ValueMappingRow>[] = [
    {
      key: "sourceFile",
      header: headerWithSub("Source File", "Uploaded Mapping File"),
      minWidth: "200px",
      render: (_value, row) => (
        <FormSelect
          options={fileOptions}
          value={row.mappingFileId}
          onValueChange={(value) =>
            onRowChange(row.id, {
              mappingFileId: value,
              sourceColumn: undefined,
              sourceValue: undefined,
              dimsValue: undefined,
            })
          }
          placeholder="Select file"
        />
      ),
    },
    {
      key: "sourceColumn",
      header: headerWithSub("Source Column", "Origin"),
      minWidth: "170px",
      render: (_value, row) => (
        <FormSelect
          options={columnOptions(row.mappingFileId)}
          value={row.sourceColumn}
          onValueChange={(value) =>
            onRowChange(row.id, {
              sourceColumn: value,
              sourceValue: undefined,
              // A new column may resolve to a different dropdown — clear the value.
              dimsValue: undefined,
            })
          }
          placeholder="Select column"
          disabled={!row.mappingFileId}
        />
      ),
    },
    {
      key: "sourceValue",
      header: headerWithSub("Source Value", "Raw Value from Source"),
      minWidth: "170px",
      render: (_value, row) => (
        <FormSelect
          options={valueOptions(row.mappingFileId, row.sourceColumn)}
          value={row.sourceValue}
          onValueChange={(value) => onRowChange(row.id, { sourceValue: value })}
          placeholder="Select value"
          disabled={!row.sourceColumn}
        />
      ),
    },
    {
      key: "dimsField",
      header: headerWithSub("DIMS Field", "Target Dropdown"),
      minWidth: "220px",
      render: (_value, row) => {
        const effectiveId = getEffectiveDropdownId(row, dropdownFields);
        return (
          <FormComboBox
            options={fieldOptions}
            value={effectiveId ?? ""}
            onValueChange={(value) => {
              const def = dropdownDefinitions.find(
                (d) => d.dropdownId === value
              );
              onRowChange(row.id, {
                dropdownId: value || undefined,
                dimsFieldLabel: def ? fieldLabel(def) : undefined,
                // Values belong to the previous dropdown — clear on change.
                dimsValue: undefined,
              });
            }}
            placeholder="Select a dropdown"
            searchPlaceholder="Search dropdowns…"
            emptyMessage="No dropdowns found"
          />
        );
      },
    },
    {
      key: "dimsValue",
      header: headerWithSub("DIMS Value", "Map to DIMS Dropdown"),
      minWidth: "200px",
      render: (_value, row) => {
        const effectiveId = getEffectiveDropdownId(row, dropdownFields);
        return (
          <FormSelect
            options={dimsValueOptions(effectiveId)}
            value={row.dimsValue}
            onValueChange={(value) => onRowChange(row.id, { dimsValue: value })}
            placeholder="Select DIMS value"
            disabled={!effectiveId}
          />
        );
      },
    },
    {
      key: "status",
      header: "Status",
      minWidth: "120px",
      render: (_value, row) =>
        isRowMapped(row) ? (
          <StatusChip label="Mapped" color="green" />
        ) : (
          <StatusChip label="Unmapped" color="yellow" />
        ),
    },
    {
      key: "remarks",
      header: "Remarks",
      minWidth: "190px",
      render: (_value, row) => {
        if (isRowMapped(row)) return <span className="text-gray-400">—</span>;
        const needsField =
          !!row.sourceColumn && !getEffectiveDropdownId(row, dropdownFields);
        return (
          <span className="text-xs font-medium text-dims-red">
            {needsField ? "Select a DIMS field" : "Complete all fields"}
          </span>
        );
      },
    },
    {
      key: "actions",
      header: "Action",
      width: "80px",
      minWidth: "80px",
      render: (_value, row) => (
        <div className="flex justify-end">
          <IconButton
            icon={Trash2}
            iconSize={16}
            color="red"
            tooltip="Remove row"
            aria-label="Remove row"
            onClick={() => onRemoveRow(row.id)}
          />
        </div>
      ),
    },
  ];

  return columns as unknown as Column<Record<string, unknown>>[];
};

// ─── Seed data (mirrors the design) ─────────────────────────────────────────────
// The seed mapping file's columns match the Map Data Points seed data points'
// dbColumnNames (gender → ddf_participant_gender, supervision_status →
// ddf_probation_status) so they resolve to a DIMS dropdown out of the box.

export const seedMappingFiles: MappingFileMeta[] = [
  {
    id: "seed-mapping-file-1",
    name: "DIMS_Static_Dropdown_Mapping.xlsx",
    uploadedOn: "2026-05-20T10:35:00",
    uploadedBy: "Bhavika Negi",
    columns: ["gender", "supervision_status"],
    columnValues: {
      gender: ["F", "M", "U"],
      supervision_status: ["Active", "Revoked", "Completed"],
    },
  },
];

// Auto-generated shape (one row per column × value); a couple pre-mapped and one
// left unmapped to exercise the summary. DIMS values are fixture value CODES.
export const seedValueMappingRows: ValueMappingRow[] = [
  { id: "v1", mappingFileId: "seed-mapping-file-1", sourceColumn: "gender", sourceValue: "F", dimsValue: "female" },
  { id: "v2", mappingFileId: "seed-mapping-file-1", sourceColumn: "gender", sourceValue: "M", dimsValue: "male" },
  { id: "v3", mappingFileId: "seed-mapping-file-1", sourceColumn: "gender", sourceValue: "U", dimsValue: "" },
  { id: "v4", mappingFileId: "seed-mapping-file-1", sourceColumn: "supervision_status", sourceValue: "Active", dimsValue: "active" },
  { id: "v5", mappingFileId: "seed-mapping-file-1", sourceColumn: "supervision_status", sourceValue: "Revoked", dimsValue: "revoked" },
  { id: "v6", mappingFileId: "seed-mapping-file-1", sourceColumn: "supervision_status", sourceValue: "Completed", dimsValue: "" },
];
