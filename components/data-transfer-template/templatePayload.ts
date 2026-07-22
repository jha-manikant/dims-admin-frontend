import {
  TemplateDetailsFormValues,
  UploadedDataFile,
} from "@/components/data-transfer-template/dataTransferTemplateUtils";
import { DataPointMappings } from "@/components/data-transfer-template/steps/mapDataPointsUtils";
import {
  getEffectiveDropdownId,
  MappingFileMeta,
  ValueMappingRow,
} from "@/components/data-transfer-template/steps/uploadMappingFileUtils";
import type {
  DataTransferTemplateDetail,
  TemplateBody,
  TemplateStatus,
} from "@/lib/api/dataTransferTemplates";
import type {
  DataPointMappingEntity,
  DocketDropdownField,
  MappingDataPoint,
} from "@/lib/dims/mappings";

/**
 * Converts the wizard's in-memory state to/from the API's template resource.
 *
 * Two contract details drive everything here:
 *
 * 1. **`clientId`** — nested rows reference files by a payload-unique *client*
 *    key, never by id (the server assigns real uuids on every save and remaps).
 *    The wizard's own file ids double as those keys.
 * 2. **Stale `dataPointId`s** — editing a Map Data Points mapping rebuilds its
 *    data points with new ids, so a previously saved template can hold ids that
 *    no longer resolve. We always persist `legibleName`/`dbColumnName` snapshots
 *    and, on the way back in, re-key rows by `dbColumnName` when the id misses.
 */

// ─── Wizard state → API body ─────────────────────────────────────────────────

export interface TemplateWizardState {
  templateDetails: TemplateDetailsFormValues;
  uploadedFiles: UploadedDataFile[];
  mappings: DataPointMappings;
  mappingFiles: MappingFileMeta[];
  valueMappingRows: ValueMappingRow[];
  selectedMappingId?: string;
  /** The mapping that drove Step 3 — supplies the data points + their snapshots. */
  activeMapping?: DataPointMappingEntity;
  dropdownFields: DocketDropdownField[];
}

/** Every data point of a mapping, flattened across its pages in authoring order. */
export function flattenDataPoints(
  mapping?: DataPointMappingEntity
): MappingDataPoint[] {
  return mapping ? mapping.pages.flatMap((page) => page.dataPoints) : [];
}

export function toTemplateBody(
  state: TemplateWizardState,
  status: TemplateStatus
): TemplateBody {
  const {
    templateDetails,
    uploadedFiles,
    mappings,
    mappingFiles,
    valueMappingRows,
    selectedMappingId,
    activeMapping,
    dropdownFields,
  } = state;

  return {
    templateName: templateDetails.templateName.trim(),
    // Entity is mandatory; the Step-1 form enforces it before submit. Trimmed
    // because the server rejects a whitespace-only id. `entityName` must be
    // omitted rather than sent as "" — an empty string fails validation, and the
    // server defaults the name from the id.
    entityId: templateDetails.entityId.trim(),
    entityName: templateDetails.entityName.trim() || undefined,
    docketType: templateDetails.docketType,
    docketName: templateDetails.docketName || undefined,
    // The mapping that actually drove Step 3 wins: `activeMapping` already
    // resolves a stale/absent selection to the docket's first mapping. Fall back
    // to the raw selection only while the docket's mappings are still loading.
    dataPointMappingId: activeMapping?.id ?? selectedMappingId ?? null,
    status,

    dataFiles: uploadedFiles.map((file) => ({
      clientId: file.id,
      name: file.name,
      type: file.type,
      columns: file.columns,
    })),

    // One row per data point of the active mapping (not just the mapped ones) so
    // every row carries its snapshot and the server's `final` mandatory-check
    // sees the complete picture.
    dataPointMappings: flattenDataPoints(activeMapping).map((dp) => {
      const entry = mappings[dp.id] ?? {};
      return {
        dataPointId: dp.id,
        legibleName: dp.legibleName,
        dbColumnName: dp.dbColumnName,
        // Already a `dataFiles[].clientId` — the wizard keys files by that id.
        sourceDataFileId: entry.fileId ?? null,
        sourceColumn: entry.column ?? null,
        defaultValue: entry.defaultValue || null,
      };
    }),

    mappingFiles: mappingFiles.map((file) => ({
      clientId: file.id,
      name: file.name,
      columns: file.columns,
      columnValues: file.columnValues,
      uploadedBy: file.uploadedBy || null,
    })),

    valueMappings: valueMappingRows.map((row) => ({
      mappingFileId: row.mappingFileId ?? null,
      sourceColumn: row.sourceColumn ?? null,
      sourceValue: row.sourceValue ?? null,
      // Persist the EFFECTIVE dropdown (explicit choice, else the one resolved
      // from the source column) — the server can't auto-resolve, so sending only
      // an explicit override would lose the association on reload.
      dropdownId: getEffectiveDropdownId(row, dropdownFields) ?? null,
      dimsFieldLabel: row.dimsFieldLabel ?? null,
      dimsValue: row.dimsValue ?? null,
    })),
  };
}

// ─── API detail → wizard state ───────────────────────────────────────────────

export interface HydratedTemplate {
  templateDetails: TemplateDetailsFormValues;
  uploadedFiles: UploadedDataFile[];
  mappings: DataPointMappings;
  mappingFiles: MappingFileMeta[];
  valueMappingRows: ValueMappingRow[];
  selectedMappingId?: string;
}

/**
 * Rebuilds wizard state from a saved template. Pass the referenced mapping so
 * Step-3 rows can be re-keyed onto its *current* data-point ids; without it the
 * stored ids are used as-is.
 */
export function fromTemplateDetail(
  detail: DataTransferTemplateDetail,
  mappingEntity?: DataPointMappingEntity
): HydratedTemplate {
  const dataPoints = flattenDataPoints(mappingEntity);
  const byId = new Map(dataPoints.map((dp) => [dp.id, dp]));
  const byDbColumn = new Map(
    dataPoints.map((dp) => [dp.dbColumnName.trim().toLowerCase(), dp])
  );

  const mappings: DataPointMappings = {};
  for (const row of detail.dataPointMappings) {
    // Skip rows that carry nothing useful — they'd just be empty entries.
    if (!row.sourceDataFileId && !row.sourceColumn && !row.defaultValue) continue;

    // With a mapping in hand: prefer the stored id, else re-key by the
    // snapshot's DB column (the mapping was rebuilt with fresh ids). Still no
    // match → that data point is gone, so drop the row. Without a mapping,
    // keep the stored id as-is.
    let key: string | undefined;
    if (mappingEntity) {
      key = byId.has(row.dataPointId)
        ? row.dataPointId
        : row.dbColumnName
        ? byDbColumn.get(row.dbColumnName.trim().toLowerCase())?.id
        : undefined;
    } else {
      key = row.dataPointId;
    }
    if (!key) continue;

    mappings[key] = {
      fileId: row.sourceDataFileId ?? undefined,
      column: row.sourceColumn ?? undefined,
      defaultValue: row.defaultValue ?? undefined,
    };
  }

  return {
    templateDetails: {
      templateName: detail.templateName,
      // Persisted by the backend. Still "" for templates saved before Entity
      // existed (the API returns null and the client maps it to "").
      entityId: detail.entityId,
      entityName: detail.entityName,
      docketType: detail.docketType,
      docketName: detail.docketName,
    },
    // The API doesn't return a per-file timestamp; the template's own createdOn
    // is the closest meaningful value for the "Uploaded On" column.
    uploadedFiles: detail.dataFiles.map((file) => ({
      id: file.id,
      name: file.name,
      type: file.type === "XLSX" ? "XLSX" : "CSV",
      columns: file.columns ?? [],
      uploadedOn: detail.createdOn,
    })),
    mappings,
    mappingFiles: detail.mappingFiles.map((file) => ({
      id: file.id,
      name: file.name,
      uploadedOn: detail.createdOn,
      uploadedBy: file.uploadedBy ?? "",
      columns: file.columns ?? [],
      columnValues: file.columnValues ?? {},
    })),
    valueMappingRows: detail.valueMappings.map((row) => ({
      id: row.id,
      mappingFileId: row.mappingFileId ?? undefined,
      sourceColumn: row.sourceColumn ?? undefined,
      sourceValue: row.sourceValue ?? undefined,
      dropdownId: row.dropdownId ?? undefined,
      dimsFieldLabel: row.dimsFieldLabel ?? undefined,
      dimsValue: row.dimsValue ?? undefined,
    })),
    selectedMappingId: detail.dataPointMappingId ?? undefined,
  };
}

/** The name given to a template opened via the list's Copy action. */
export function copyTemplateName(name: string): string {
  return `${name} (Copy)`;
}

// ─── Payload guardrails ──────────────────────────────────────────────────────
// The endpoint accepts a 2 MB body with per-collection caps; fail early with a
// clear message rather than letting the request 400.

const LIMITS = {
  dataFiles: 50,
  mappingFiles: 50,
  dataPointMappings: 1000,
  valueMappings: 5000,
} as const;

export function getPayloadLimitError(body: TemplateBody): string | null {
  if (body.dataFiles.length > LIMITS.dataFiles)
    return `Too many data files (${body.dataFiles.length}). The limit is ${LIMITS.dataFiles}.`;
  if (body.mappingFiles.length > LIMITS.mappingFiles)
    return `Too many mapping files (${body.mappingFiles.length}). The limit is ${LIMITS.mappingFiles}.`;
  if (body.dataPointMappings.length > LIMITS.dataPointMappings)
    return `Too many data points (${body.dataPointMappings.length}). The limit is ${LIMITS.dataPointMappings}.`;
  if (body.valueMappings.length > LIMITS.valueMappings)
    return `Too many value-mapping rows (${body.valueMappings.length}). The limit is ${LIMITS.valueMappings}.`;
  return null;
}
