import { apiDelete, apiGet, apiPost, apiPut } from "@/lib/api/client";
import type { Paginated } from "@/lib/api/types";
import type {
  DataPointMappingEntity,
  DataPointMappingSummary,
  MappingBody,
} from "@/lib/dims/mappings";
import type { DropdownRef } from "@/lib/dims/types";

// ─── Raw API shapes (see docs/map-data-points-api-spec.md) ───────────────────
// Mapped to the frontend domain types below so callers never see the API's
// `createdAt` / `createdBy: { id, name }` / nullable dropdown fields.

interface ApiCreatedBy {
  id: string;
  name: string;
}

interface ApiDropdownRef {
  dropdownId: string;
  moduleId: string | null;
  moduleName: string | null;
  dropdownKey: string | null;
  label: string | null;
  capturedAt: string | null;
}

interface ApiDataPoint {
  id: string;
  legibleName: string;
  dbColumnName: string;
  mandatory: boolean;
  isDropdown: boolean;
  dropdown?: ApiDropdownRef;
}

interface ApiPage {
  id: string;
  pageName: string;
  dataPoints: ApiDataPoint[];
}

interface ApiMappingDetail {
  id: string;
  mappingName: string;
  docketType: string;
  docketName: string;
  pages: ApiPage[];
  createdBy: ApiCreatedBy;
  createdAt: string;
  updatedAt: string;
}

interface ApiMappingListItem {
  id: string;
  mappingName: string;
  docketType: string;
  docketName: string;
  pageCount: number;
  dataPointCount: number;
  createdBy: ApiCreatedBy;
  createdAt: string;
}

// ─── Mappers: raw API → frontend domain ──────────────────────────────────────

const mapDropdown = (d: ApiDropdownRef): DropdownRef => ({
  dropdownId: d.dropdownId,
  moduleId: d.moduleId ?? "",
  moduleName: d.moduleName ?? "",
  dropdownKey: d.dropdownKey ?? "",
  label: d.label ?? "",
  capturedAt: d.capturedAt ?? "",
});

const mapDetail = (m: ApiMappingDetail): DataPointMappingEntity => ({
  id: m.id,
  mappingName: m.mappingName,
  docketType: m.docketType,
  docketName: m.docketName,
  pages: m.pages.map((p) => ({
    id: p.id,
    pageName: p.pageName,
    dataPoints: p.dataPoints.map((dp) => ({
      id: dp.id,
      legibleName: dp.legibleName,
      dbColumnName: dp.dbColumnName,
      mandatory: dp.mandatory,
      isDropdown: dp.isDropdown,
      dropdown: dp.dropdown ? mapDropdown(dp.dropdown) : undefined,
    })),
  })),
  // Field adapter: API createdAt/createdBy → FE createdOn/createdBy(name).
  createdOn: m.createdAt,
  createdBy: m.createdBy?.name ?? "",
});

const mapListItem = (m: ApiMappingListItem): DataPointMappingSummary => ({
  id: m.id,
  mappingName: m.mappingName,
  docketType: m.docketType,
  docketName: m.docketName,
  pageCount: m.pageCount,
  dataPointCount: m.dataPointCount,
  createdOn: m.createdAt,
  createdBy: m.createdBy?.name ?? "",
});

// ─── Endpoints ───────────────────────────────────────────────────────────────

const BASE = "/admin/data-point-mappings";

export interface ListDataPointMappingsParams {
  q?: string;
  docketType?: string;
  page?: number;
  pageSize?: number;
}

export interface DataPointMappingsPage {
  items: DataPointMappingSummary[];
  total: number;
}

export const listDataPointMappings = (
  params: ListDataPointMappingsParams = {}
): Promise<DataPointMappingsPage> =>
  apiGet<Paginated<ApiMappingListItem>>(BASE, {
    query: {
      q: params.q,
      docketType: params.docketType,
      page: params.page,
      pageSize: params.pageSize,
    },
  }).then((r) => ({ items: r.items.map(mapListItem), total: r.total }));

export const getDataPointMapping = (
  id: string
): Promise<DataPointMappingEntity> =>
  apiGet<{ mapping: ApiMappingDetail }>(`${BASE}/${id}`).then((r) =>
    mapDetail(r.mapping)
  );

export const createDataPointMapping = (
  body: MappingBody
): Promise<DataPointMappingEntity> =>
  apiPost<{ mapping: ApiMappingDetail }>(BASE, body).then((r) =>
    mapDetail(r.mapping)
  );

export const updateDataPointMapping = (
  id: string,
  body: MappingBody
): Promise<DataPointMappingEntity> =>
  apiPut<{ mapping: ApiMappingDetail }>(`${BASE}/${id}`, body).then((r) =>
    mapDetail(r.mapping)
  );

export const deleteDataPointMapping = (id: string): Promise<void> =>
  apiDelete<void>(`${BASE}/${id}`);
