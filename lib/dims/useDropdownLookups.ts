"use client";

import {
  useQueries,
  useQuery,
  type UseQueryResult,
} from "@tanstack/react-query";
import { useCallback, useMemo } from "react";
import {
  getDropdownValues,
  listDropdownDefinitions,
  type ListDropdownParams,
} from "./dropdowns";
import type { DropdownValue, DropdownValueSet } from "./types";

// Dropdown definitions/values change rarely; keep them fresh for a few minutes
// so re-opening the picker doesn't refetch and flicker.
const LOOKUP_STALE_TIME = 5 * 60 * 1000;

/**
 * All dropdown definitions for the reference picker (`GET /dropdowns`). Served
 * from fixtures until the API exists — see {@link ./dropdowns}.
 */
export function useDropdownDefinitions(params: ListDropdownParams = {}) {
  return useQuery({
    queryKey: ["dims", "dropdowns", params],
    queryFn: ({ signal }) => listDropdownDefinitions(params, signal),
    staleTime: LOOKUP_STALE_TIME,
  });
}

/**
 * The value set for one dropdown, fetched lazily at mapping time
 * (`GET /dropdowns/{dropdownId}/values`). Disabled until an id is provided.
 */
export function useDropdownValues(dropdownId: string | undefined) {
  return useQuery({
    queryKey: ["dims", "dropdown-values", dropdownId],
    queryFn: ({ signal }) => getDropdownValues(dropdownId as string, signal),
    enabled: !!dropdownId,
    staleTime: LOOKUP_STALE_TIME,
  });
}

/**
 * Batch variant of {@link useDropdownValues} for the several dropdowns referenced
 * by a table's rows — a per-row hook call isn't possible inside a cell render.
 * Returns a `{ dropdownId -> values }` map (shares the same query cache/keys).
 */
export function useDropdownValuesByIds(ids: string[]): {
  valuesById: Record<string, DropdownValue[]>;
  isLoading: boolean;
} {
  // Stabilise the id list (by content) and the combine function so react-query
  // can memoise the combined result — otherwise a new object every render would
  // churn any `columns`/memo that depends on it (e.g. reset DataTable pagination).
  const key = Array.from(new Set(ids.filter(Boolean))).sort().join("|");
  const uniqueIds = useMemo(() => (key ? key.split("|") : []), [key]);

  const combine = useCallback(
    (results: UseQueryResult<DropdownValueSet>[]) => {
      const valuesById: Record<string, DropdownValue[]> = {};
      results.forEach((res, i) => {
        if (res.data) valuesById[uniqueIds[i]] = res.data.values;
      });
      return { valuesById, isLoading: results.some((r) => r.isLoading) };
    },
    [uniqueIds]
  );

  return useQueries({
    queries: uniqueIds.map((id) => ({
      queryKey: ["dims", "dropdown-values", id],
      queryFn: ({ signal }: { signal?: AbortSignal }) =>
        getDropdownValues(id, signal),
      staleTime: LOOKUP_STALE_TIME,
    })),
    combine,
  });
}
