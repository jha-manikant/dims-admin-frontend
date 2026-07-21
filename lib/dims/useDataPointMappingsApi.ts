"use client";

import {
  useMutation,
  useQueries,
  useQuery,
  useQueryClient,
  type UseQueryResult,
} from "@tanstack/react-query";
import { useCallback, useMemo } from "react";
import {
  createDataPointMapping,
  deleteDataPointMapping,
  getDataPointMapping,
  listDataPointMappings,
  updateDataPointMapping,
} from "@/lib/api/dataPointMappings";
import type { DataPointMappingEntity, MappingBody } from "@/lib/dims/mappings";

// Reads are cached briefly; mutations invalidate to force a refresh.
const READ_STALE_TIME = 30 * 1000;

// Query keys — ad-hoc literals per the app convention. Everything list-ish lives
// under ["dataPointMappings", …] so one prefix invalidation refreshes both the
// page list and the DTT by-docket lists; details are ["dataPointMapping", id].
const listKey = ["dataPointMappings", "list"] as const;
const docketKey = (docketType?: string) =>
  ["dataPointMappings", "docket", docketType] as const;
const detailKey = (id: string | undefined) => ["dataPointMapping", id] as const;

/** The full mapping list (summaries) for the Map Data Points page. */
export function useDataPointMappingsList(enabled = true) {
  return useQuery({
    queryKey: listKey,
    queryFn: () => listDataPointMappings({ pageSize: 200 }),
    enabled,
    staleTime: READ_STALE_TIME,
  });
}

/** One mapping, fully nested — for the Edit/View drawer. */
export function useDataPointMapping(id: string | undefined, enabled = true) {
  return useQuery({
    queryKey: detailKey(id),
    queryFn: () => getDataPointMapping(id as string),
    enabled: enabled && !!id,
    staleTime: READ_STALE_TIME,
  });
}

/**
 * All of a docket's mappings, fully nested — for Data Transfer Template Steps 3
 * and 4. Fetches the by-docket list (summaries) then each detail (reusing the
 * shared ["dataPointMapping", id] cache), combined into one loading/error state.
 */
export function useDocketMappings(docketType?: string): {
  mappings: DataPointMappingEntity[];
  isLoading: boolean;
  isError: boolean;
  refetch: () => void;
} {
  const listQuery = useQuery({
    queryKey: docketKey(docketType),
    queryFn: () => listDataPointMappings({ docketType, pageSize: 200 }),
    enabled: !!docketType,
    staleTime: READ_STALE_TIME,
  });

  // Preserve the list's order; a stable string key keeps `ids` referentially
  // stable so the useQueries array below doesn't churn every render.
  const idKey = (listQuery.data?.items ?? []).map((i) => i.id).join("|");
  const ids = useMemo(() => (idKey ? idKey.split("|") : []), [idKey]);

  const combine = useCallback(
    (results: UseQueryResult<DataPointMappingEntity>[]) => ({
      mappings: results
        .map((r) => r.data)
        .filter((d): d is DataPointMappingEntity => !!d),
      isLoading: results.some((r) => r.isLoading),
      isError: results.some((r) => r.isError),
    }),
    []
  );

  const details = useQueries({
    queries: ids.map((id) => ({
      queryKey: detailKey(id),
      queryFn: () => getDataPointMapping(id),
      staleTime: READ_STALE_TIME,
    })),
    combine,
  });

  return {
    mappings: details.mappings,
    isLoading: listQuery.isLoading || (ids.length > 0 && details.isLoading),
    isError: listQuery.isError || details.isError,
    refetch: () => listQuery.refetch(),
  };
}

// ─── Mutations (invalidation centralized; callers add toasts/close) ───────────

export function useCreateDataPointMapping() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (body: MappingBody) => createDataPointMapping(body),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["dataPointMappings"] }),
  });
}

export function useUpdateDataPointMapping() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, body }: { id: string; body: MappingBody }) =>
      updateDataPointMapping(id, body),
    onSuccess: (_data, { id }) => {
      qc.invalidateQueries({ queryKey: ["dataPointMappings"] });
      qc.invalidateQueries({ queryKey: detailKey(id) });
    },
  });
}

export function useDeleteDataPointMapping() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => deleteDataPointMapping(id),
    onSuccess: (_data, id) => {
      qc.invalidateQueries({ queryKey: ["dataPointMappings"] });
      qc.invalidateQueries({ queryKey: detailKey(id) });
    },
  });
}
