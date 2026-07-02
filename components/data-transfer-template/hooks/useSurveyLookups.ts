"use client";

import {
  getGlobalEntityList,
  getProgramListByGlobalEntity,
} from "@/lib/api/surveyManagement";
import { useQuery } from "@tanstack/react-query";

// Entities and programs change rarely; keep them fresh for a few minutes so
// navigating back to Step 1 doesn't refetch and flicker the dropdowns.
const LOOKUP_STALE_TIME = 5 * 60 * 1000;

/** Global Entities for the Entity dropdown (`GET /GetGlobalEntityList`). */
export function useGlobalEntities() {
  return useQuery({
    queryKey: ["survey", "global-entities"],
    queryFn: ({ signal }) => getGlobalEntityList(signal),
    staleTime: LOOKUP_STALE_TIME,
  });
}

/**
 * Programs (dockets) for the selected entity
 * (`GET /GetProgramListByGlobalEntityID`). Disabled until an entity is chosen.
 */
export function useProgramsByEntity(globalEntityId: string | undefined) {
  return useQuery({
    queryKey: ["survey", "programs", globalEntityId],
    queryFn: ({ signal }) =>
      getProgramListByGlobalEntity(globalEntityId as string, signal),
    enabled: !!globalEntityId,
    staleTime: LOOKUP_STALE_TIME,
  });
}
