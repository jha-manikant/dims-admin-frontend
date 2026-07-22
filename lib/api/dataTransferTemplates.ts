import { ApiError, apiDelete, apiGet, apiPost, apiPut } from "@/lib/api/client";
import type { Paginated } from "@/lib/api/types";

// ─── Request body (see docs/data-transfer-template-api-spec.md) ──────────────
// NOTE the `clientId` contract: nested rows reference files by a payload-unique
// CLIENT key, never by id — the server inserts the files, assigns real uuids and
// remaps every reference. `dataPointMappings[].sourceDataFileId` holds a
// `dataFiles[].clientId`; `valueMappings[].mappingFileId` holds a
// `mappingFiles[].clientId`. Dangling references are rejected with a 400.

export type TemplateStatus = "draft" | "final";

export interface DataFileInput {
  /** Payload-unique key; the wizard's `${name}-${size}` id works as-is. */
  clientId: string;
  name: string;
  type: "CSV" | "XLSX";
  columns: string[];
}

export interface DataPointMappingInput {
  dataPointId: string;
  /** Snapshots — always sent so a stale `dataPointId` can fall back to `dbColumnName`. */
  legibleName?: string | null;
  dbColumnName?: string | null;
  /** A `dataFiles[].clientId`, not an id. */
  sourceDataFileId?: string | null;
  sourceColumn?: string | null;
  defaultValue?: string | null;
}

export interface MappingFileInput {
  clientId: string;
  name: string;
  columns: string[];
  columnValues: Record<string, string[]>;
  uploadedBy?: string | null;
}

export interface ValueMappingInput {
  /** A `mappingFiles[].clientId`, not an id. */
  mappingFileId?: string | null;
  sourceColumn?: string | null;
  sourceValue?: string | null;
  dropdownId?: string | null;
  dimsFieldLabel?: string | null;
  /** The DIMS dropdown value CODE, never the label. */
  dimsValue?: string | null;
}

export interface TemplateBody {
  templateName: string;
  /**
   * Global Entity from the Case Management API. Required — the backend rejects
   * a create/update without it (400 VALIDATION_ERROR). `entityName` mirrors
   * `docketName`: an optional display snapshot the backend defaults from the id.
   */
  entityId: string;
  entityName?: string;
  docketType: string;
  docketName?: string;
  dataPointMappingId?: string | null;
  status: TemplateStatus;
  dataFiles: DataFileInput[];
  dataPointMappings: DataPointMappingInput[];
  mappingFiles: MappingFileInput[];
  valueMappings: ValueMappingInput[];
}

// ─── Raw API response shapes ─────────────────────────────────────────────────

interface ApiCreatedBy {
  id: string;
  name: string;
}

interface ApiTemplateListItem {
  id: string;
  templateName: string;
  entityId?: string | null;
  entityName?: string | null;
  docketType: string;
  docketName: string;
  status: TemplateStatus;
  dataFileCount: number;
  valueMappingCount: number;
  createdBy: ApiCreatedBy;
  createdAt: string;
}

interface ApiDataFile {
  id: string;
  name: string;
  type: string;
  columns: string[];
  storageKey: string | null;
}

interface ApiDataPointMappingRow {
  id: string;
  dataPointId: string;
  legibleName: string | null;
  dbColumnName: string | null;
  sourceDataFileId: string | null;
  sourceColumn: string | null;
  defaultValue: string | null;
}

interface ApiMappingFile {
  id: string;
  name: string;
  columns: string[];
  columnValues: Record<string, string[]>;
  uploadedBy: string | null;
  storageKey: string | null;
}

interface ApiValueMappingRow {
  id: string;
  mappingFileId: string | null;
  sourceColumn: string | null;
  sourceValue: string | null;
  dropdownId: string | null;
  dimsFieldLabel: string | null;
  dimsValue: string | null;
}

interface ApiTemplateDetail {
  id: string;
  templateName: string;
  entityId?: string | null;
  entityName?: string | null;
  docketType: string;
  docketName: string;
  dataPointMappingId: string | null;
  status: TemplateStatus;
  dataFiles: ApiDataFile[];
  dataPointMappings: ApiDataPointMappingRow[];
  mappingFiles: ApiMappingFile[];
  valueMappings: ApiValueMappingRow[];
  createdBy: ApiCreatedBy;
  createdAt: string;
  updatedAt: string;
}

// ─── Frontend-facing entities ────────────────────────────────────────────────
// Field adapter (same as the mappings client): API `createdAt` → `createdOn`,
// API `createdBy: {id,name}` → a display-name string.

/** Row shape for the Step-1 Template List. */
export interface DataTransferTemplateSummary {
  id: string;
  templateName: string;
  entityId: string;
  entityName: string;
  docketType: string;
  docketName: string;
  status: TemplateStatus;
  dataFileCount: number;
  valueMappingCount: number;
  /** ISO timestamp. */
  createdOn: string;
  createdBy: string;
}

export interface DataTransferTemplateDetail {
  id: string;
  templateName: string;
  entityId: string;
  entityName: string;
  docketType: string;
  docketName: string;
  dataPointMappingId: string | null;
  status: TemplateStatus;
  dataFiles: ApiDataFile[];
  dataPointMappings: ApiDataPointMappingRow[];
  mappingFiles: ApiMappingFile[];
  valueMappings: ApiValueMappingRow[];
  createdOn: string;
  createdBy: string;
}

export type TemplateDataFile = ApiDataFile;
export type TemplateDataPointMappingRow = ApiDataPointMappingRow;
export type TemplateMappingFile = ApiMappingFile;
export type TemplateValueMappingRow = ApiValueMappingRow;

const mapListItem = (t: ApiTemplateListItem): DataTransferTemplateSummary => ({
  id: t.id,
  templateName: t.templateName,
  entityId: t.entityId ?? "",
  entityName: t.entityName ?? "",
  docketType: t.docketType,
  docketName: t.docketName,
  status: t.status,
  dataFileCount: t.dataFileCount,
  valueMappingCount: t.valueMappingCount,
  createdOn: t.createdAt,
  createdBy: t.createdBy?.name ?? "",
});

const mapDetail = (t: ApiTemplateDetail): DataTransferTemplateDetail => ({
  id: t.id,
  templateName: t.templateName,
  entityId: t.entityId ?? "",
  entityName: t.entityName ?? "",
  docketType: t.docketType,
  docketName: t.docketName,
  dataPointMappingId: t.dataPointMappingId,
  status: t.status,
  dataFiles: t.dataFiles ?? [],
  dataPointMappings: t.dataPointMappings ?? [],
  mappingFiles: t.mappingFiles ?? [],
  valueMappings: t.valueMappings ?? [],
  createdOn: t.createdAt,
  createdBy: t.createdBy?.name ?? "",
});

// ─── Endpoints ───────────────────────────────────────────────────────────────

const BASE = "/admin/data-transfer-templates";

export interface ListTemplatesParams {
  q?: string;
  docketType?: string;
  status?: TemplateStatus;
  page?: number;
  pageSize?: number;
}

export interface DataTransferTemplatesPage {
  items: DataTransferTemplateSummary[];
  total: number;
}

export const listDataTransferTemplates = (
  params: ListTemplatesParams = {}
): Promise<DataTransferTemplatesPage> =>
  apiGet<Paginated<ApiTemplateListItem>>(BASE, {
    query: {
      q: params.q,
      docketType: params.docketType,
      status: params.status,
      page: params.page,
      pageSize: params.pageSize,
    },
  }).then((r) => ({ items: r.items.map(mapListItem), total: r.total }));

export const getDataTransferTemplate = (
  id: string
): Promise<DataTransferTemplateDetail> =>
  apiGet<{ template: ApiTemplateDetail }>(`${BASE}/${id}`).then((r) =>
    mapDetail(r.template)
  );

export const createDataTransferTemplate = (
  body: TemplateBody
): Promise<DataTransferTemplateDetail> =>
  apiPost<{ template: ApiTemplateDetail }>(BASE, body).then((r) =>
    mapDetail(r.template)
  );

export const updateDataTransferTemplate = (
  id: string,
  body: TemplateBody
): Promise<DataTransferTemplateDetail> =>
  apiPut<{ template: ApiTemplateDetail }>(`${BASE}/${id}`, body).then((r) =>
    mapDetail(r.template)
  );

export const deleteDataTransferTemplate = (id: string): Promise<void> =>
  apiDelete<void>(`${BASE}/${id}`);

// ─── Error readers ───────────────────────────────────────────────────────────

export interface UnmappedDataPoint {
  dataPointId: string;
  legibleName: string;
}

/**
 * Saving as `final` with unmapped mandatory data points returns a 400 carrying
 * `details.unmapped`. Surfacing those names points the user straight back at
 * Step 3. Returns [] for any other error.
 */
export function getUnmappedDataPoints(error: unknown): UnmappedDataPoint[] {
  if (!(error instanceof ApiError)) return [];
  const unmapped = error.details?.unmapped;
  if (!Array.isArray(unmapped)) return [];
  return unmapped.flatMap((entry) => {
    if (!entry || typeof entry !== "object") return [];
    const { dataPointId, legibleName } = entry as Record<string, unknown>;
    return [
      {
        dataPointId: typeof dataPointId === "string" ? dataPointId : "",
        legibleName: typeof legibleName === "string" ? legibleName : "",
      },
    ];
  });
}

/** True when the save failed because the template name is taken in this docket. */
export function isDuplicateNameError(error: unknown): boolean {
  return error instanceof ApiError && error.status === 409;
}

/**
 * True when a 400 blames `entityId`/`entityName`. The raw Zod text ("String must
 * contain at least 1 character(s)") is meaningless to a user, so callers swap in
 * their own message and send them back to Step 1.
 */
export function isEntityValidationError(error: unknown): boolean {
  if (!(error instanceof ApiError) || error.code !== "VALIDATION_ERROR") {
    return false;
  }
  return error.issues.some((issue) =>
    /^entity(Id|Name)$/.test((issue.path ?? "").trim())
  );
}
