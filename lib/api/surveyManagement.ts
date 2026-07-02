import { ApiError } from "./client";
import type { ApiErrorBody, GlobalEntity, SurveyProgram } from "./types";

/**
 * Client for the Case Management "Survey Management" API.
 *
 * This is a **separate external service** from the admin backend that `client.ts`
 * talks to, so it gets its own thin client rather than reusing `apiGet`:
 *   - It lives on a different domain, so the admin's cookie credentials and its
 *     401 → /login redirect must NOT apply here (a 401 from this service should
 *     surface as a normal load error, not sign the admin out).
 *   - Its responses are raw JSON arrays, not the admin's `{ success, ... }`
 *     envelope, so field mapping is normalized on the way in.
 * The shared {@link ApiError} type is reused so callers handle errors uniformly.
 */

const BASE_URL =
  process.env.NEXT_PUBLIC_SURVEY_API_BASE_URL ??
  "https://dims-casemanagement.datagainservices.com/api/v1/SurveyManagement";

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

async function surveyGet<T>(path: string, options: RequestOptions = {}): Promise<T> {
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
// The API's exact field casing isn't guaranteed across environments, so read
// the documented key with a fallback to the common alternate casing.

function asRecord(value: unknown): Record<string, unknown> {
  return value && typeof value === "object"
    ? (value as Record<string, unknown>)
    : {};
}

/** Pulls the result list out of a raw array or a `{ data | result | items }` envelope. */
function extractArray(payload: unknown): Record<string, unknown>[] {
  if (Array.isArray(payload)) return payload.map(asRecord);
  const obj = asRecord(payload);
  for (const key of ["data", "result", "items"]) {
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

function normalizeGlobalEntity(rec: Record<string, unknown>): GlobalEntity {
  return {
    id: pickString(rec, "globalEntityID", "globalEntityId", "GlobalEntityID"),
    name: pickString(rec, "globalEntityName", "GlobalEntityName"),
  };
}

function normalizeProgram(rec: Record<string, unknown>): SurveyProgram {
  return {
    id: pickString(rec, "programId", "programID", "ProgramId"),
    name: pickString(rec, "programName", "ProgramName"),
  };
}

// ─── Endpoints ─────────────────────────────────────────────────────────────

/** `GET /GetGlobalEntityList` — all supported Global Entities. */
export async function getGlobalEntityList(
  signal?: AbortSignal
): Promise<GlobalEntity[]> {
  const payload = await surveyGet<unknown>("/GetGlobalEntityList", { signal });
  return extractArray(payload)
    .map(normalizeGlobalEntity)
    .filter((entity) => entity.id !== "");
}

/** `GET /GetProgramListByGlobalEntityID` — programs (dockets) for one entity. */
export async function getProgramListByGlobalEntity(
  globalEntityId: string,
  signal?: AbortSignal
): Promise<SurveyProgram[]> {
  const payload = await surveyGet<unknown>("/GetProgramListByGlobalEntityID", {
    query: { GlobalEntityID: globalEntityId },
    signal,
  });
  return extractArray(payload)
    .map(normalizeProgram)
    .filter((program) => program.id !== "");
}
