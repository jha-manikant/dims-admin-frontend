import { ApiError } from "@/lib/api/client";
import type { ApiErrorBody } from "@/lib/api/types";
import {
  DROPDOWN_DEFINITION_FIXTURES,
  DROPDOWN_VALUE_FIXTURES,
} from "./fixtures";
import type { DropdownDefinition, DropdownValueSet } from "./types";

/**
 * Client for the DIMS "dropdown reference" service — the catalog of dropdown
 * definitions (keys) that live across the wider DIMS modules, and the value set
 * for any one dropdown.
 *
 * The real endpoints don't exist yet, so every call is served from
 * {@link ./fixtures} while {@link USE_STUB} is true. When the API lands, set
 * `NEXT_PUBLIC_DIMS_API_BASE_URL` and flip `USE_STUB` to `false` — nothing else
 * (types, hooks, callers, stored data) changes. This is the single swap seam.
 *
 * Recommended contract:
 *   GET /dropdowns?module=&q=            → DropdownDefinition[] (no values)
 *   GET /dropdowns/{dropdownId}/values   → DropdownValueSet
 *
 * Mirrors {@link ../api/surveyManagement} — its own base URL, no admin cookie /
 * 401-redirect, and tolerant JSON normalization for an external service.
 */

// Flip to false once the endpoints exist and the base URL is configured.
const USE_STUB = true;

const BASE_URL =
  process.env.NEXT_PUBLIC_DIMS_API_BASE_URL ??
  "https://dims-casemanagement.datagainservices.com/api/v1/Dropdowns";

type Query = Record<string, string | number | boolean | undefined | null>;

interface RequestOptions {
  query?: Query;
  signal?: AbortSignal;
}

function buildUrl(path: string, query?: Query): string {
  const url = new URL(`${BASE_URL}${path.startsWith("/") ? path : `/${path}`}`);
  if (query) {
    for (const [key, value] of Object.entries(query)) {
      if (value === undefined || value === null || value === "") continue;
      url.searchParams.set(key, String(value));
    }
  }
  return url.toString();
}

async function dimsGet<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const res = await fetch(buildUrl(path, options.query), {
    method: "GET",
    headers: { Accept: "application/json" },
    signal: options.signal,
  });

  let payload: unknown = null;
  const text = await res.text();
  if (text) {
    try {
      payload = JSON.parse(text);
    } catch {
      payload = null;
    }
  }

  if (!res.ok) {
    throw new ApiError(res.status, (payload ?? {}) as Partial<ApiErrorBody>);
  }

  return payload as T;
}

// ─── Normalization ─────────────────────────────────────────────────────────
// Field casing isn't guaranteed across environments, so read the documented key
// with a fallback to the common alternate casing.

function asRecord(value: unknown): Record<string, unknown> {
  return value && typeof value === "object"
    ? (value as Record<string, unknown>)
    : {};
}

/** Pulls the result list out of a raw array or a `{ data | result | items | values }` envelope. */
function extractArray(payload: unknown): Record<string, unknown>[] {
  if (Array.isArray(payload)) return payload.map(asRecord);
  const obj = asRecord(payload);
  for (const key of ["data", "result", "items", "values"]) {
    const value = obj[key];
    if (Array.isArray(value)) return value.map(asRecord);
  }
  return [];
}

function pickString(rec: Record<string, unknown>, ...keys: string[]): string {
  for (const key of keys) {
    const value = rec[key];
    if (value !== undefined && value !== null) return String(value);
  }
  return "";
}

function pickNumber(
  rec: Record<string, unknown>,
  ...keys: string[]
): number | undefined {
  for (const key of keys) {
    const value = rec[key];
    if (value !== undefined && value !== null && value !== "") {
      const n = Number(value);
      if (!Number.isNaN(n)) return n;
    }
  }
  return undefined;
}

function normalizeDefinition(rec: Record<string, unknown>): DropdownDefinition {
  return {
    dropdownId: pickString(rec, "dropdownId", "DropdownId", "id"),
    moduleId: pickString(rec, "moduleId", "ModuleId"),
    moduleName: pickString(rec, "moduleName", "ModuleName"),
    dropdownKey: pickString(rec, "dropdownKey", "DropdownKey", "key"),
    label: pickString(rec, "label", "Label", "name"),
    valueCount: pickNumber(rec, "valueCount", "ValueCount"),
  };
}

function normalizeValue(rec: Record<string, unknown>) {
  return {
    value: pickString(rec, "value", "Value", "code"),
    label: pickString(rec, "label", "Label", "name"),
    isActive: rec.isActive === undefined ? undefined : Boolean(rec.isActive),
    sortOrder: pickNumber(rec, "sortOrder", "SortOrder"),
  };
}

// ─── Endpoints ─────────────────────────────────────────────────────────────

export interface ListDropdownParams {
  moduleId?: string;
  q?: string;
}

/** `GET /dropdowns` — all dropdown definitions (no values), for the picker. */
export async function listDropdownDefinitions(
  params: ListDropdownParams = {},
  signal?: AbortSignal
): Promise<DropdownDefinition[]> {
  if (USE_STUB) {
    const query = params.q?.trim().toLowerCase();
    return DROPDOWN_DEFINITION_FIXTURES.filter(
      (d) =>
        (!params.moduleId || d.moduleId === params.moduleId) &&
        (!query ||
          `${d.moduleName} ${d.label} ${d.dropdownKey}`
            .toLowerCase()
            .includes(query))
    );
  }

  const payload = await dimsGet<unknown>("", {
    query: { module: params.moduleId, q: params.q },
    signal,
  });
  return extractArray(payload)
    .map(normalizeDefinition)
    .filter((d) => d.dropdownId !== "");
}

/** `GET /dropdowns/{dropdownId}/values` — value set for one dropdown (lazy). */
export async function getDropdownValues(
  dropdownId: string,
  signal?: AbortSignal
): Promise<DropdownValueSet> {
  if (USE_STUB) {
    return DROPDOWN_VALUE_FIXTURES[dropdownId] ?? { dropdownId, values: [] };
  }

  const payload = await dimsGet<unknown>(
    `/${encodeURIComponent(dropdownId)}/values`,
    { signal }
  );
  const obj = asRecord(Array.isArray(payload) ? {} : payload);
  return {
    dropdownId: pickString(obj, "dropdownId", "DropdownId") || dropdownId,
    version: pickString(obj, "version", "Version") || undefined,
    values: extractArray(obj.values ?? payload)
      .map(normalizeValue)
      .filter((v) => v.value !== ""),
  };
}
