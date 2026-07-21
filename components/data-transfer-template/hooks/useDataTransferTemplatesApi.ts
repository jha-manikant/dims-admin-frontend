"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  createDataTransferTemplate,
  deleteDataTransferTemplate,
  getDataTransferTemplate,
  listDataTransferTemplates,
  updateDataTransferTemplate,
  type TemplateBody,
} from "@/lib/api/dataTransferTemplates";

// Reads are cached briefly; mutations invalidate to force a refresh.
const READ_STALE_TIME = 30 * 1000;

// Query keys — ad-hoc literals per the app convention. The list lives under
// ["dataTransferTemplates", …] so one prefix invalidation refreshes it after any
// mutation; details are ["dataTransferTemplate", id].
const listKey = ["dataTransferTemplates", "list"] as const;
const detailKey = (id: string) => ["dataTransferTemplate", id] as const;

/** The template list (summaries) for the Step-1 Template List table. */
export function useDataTransferTemplatesList(enabled = true) {
  return useQuery({
    queryKey: listKey,
    queryFn: () => listDataTransferTemplates({ pageSize: 200 }),
    enabled,
    staleTime: READ_STALE_TIME,
  });
}

/**
 * One template, fully nested — hydrates the add/edit wizard pages, which take
 * their id from the URL rather than a click handler.
 */
export function useDataTransferTemplate(id: string | undefined, enabled = true) {
  return useQuery({
    queryKey: detailKey(id ?? ""),
    queryFn: () => getDataTransferTemplate(id as string),
    enabled: enabled && !!id,
    staleTime: READ_STALE_TIME,
  });
}

// ─── Mutations (invalidation centralized; callers add toasts/navigation) ─────

export function useCreateDataTransferTemplate() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (body: TemplateBody) => createDataTransferTemplate(body),
    onSuccess: () =>
      qc.invalidateQueries({ queryKey: ["dataTransferTemplates"] }),
  });
}

export function useUpdateDataTransferTemplate() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, body }: { id: string; body: TemplateBody }) =>
      updateDataTransferTemplate(id, body),
    onSuccess: (_data, { id }) => {
      qc.invalidateQueries({ queryKey: ["dataTransferTemplates"] });
      qc.invalidateQueries({ queryKey: detailKey(id) });
    },
  });
}

export function useDeleteDataTransferTemplate() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => deleteDataTransferTemplate(id),
    onSuccess: (_data, id) => {
      qc.invalidateQueries({ queryKey: ["dataTransferTemplates"] });
      qc.removeQueries({ queryKey: detailKey(id) });
    },
  });
}
