"use client";

import { getDockets, getGlobalEntityList } from "@/lib/api/caseManagement";
import { useQuery } from "@tanstack/react-query";
import { useMemo } from "react";

// Entities and dockets change rarely; keep them fresh for a few minutes so
// navigating back to a form doesn't refetch and flicker the dropdowns.
const LOOKUP_STALE_TIME = 5 * 60 * 1000;

/** Global Entities (`GET /SurveyManagement/GetGlobalEntityList`). */
export function useGlobalEntities() {
  return useQuery({
    queryKey: ["caseManagement", "global-entities"],
    queryFn: ({ signal }) => getGlobalEntityList(signal),
    staleTime: LOOKUP_STALE_TIME,
  });
}

/**
 * Dockets (`GET /InitialScreening/GetDockets`) — the single source for both the
 * Data Transfer Template wizard and the Map Data Points form. Both MUST use this
 * same list: `docketType` is the key that links a template to its mappings
 * (see `useDocketMappings`), so the two forms have to agree on its values.
 */
export function useDockets() {
  return useQuery({
    queryKey: ["caseManagement", "dockets"],
    queryFn: ({ signal }) => getDockets(signal),
    staleTime: LOOKUP_STALE_TIME,
  });
}

export interface LookupOption {
  value: string;
  label: string;
}

export interface LookupSelectState {
  options: LookupOption[];
  placeholder: string;
  disabled: boolean;
  error?: string;
}

/**
 * Ensures an already-stored value still renders even when it isn't in the
 * fetched list — because the record predates the live docket API, the docket was
 * retired, or the lookup service is down. Without this the field would silently
 * blank out and the user could unknowingly overwrite a valid saved value.
 */
export function withSelectedFallback(
  options: LookupOption[],
  value: string | undefined,
  label: string | undefined
): LookupOption[] {
  if (!value || options.some((o) => o.value === value)) return options;
  return [{ value, label: label?.trim() || value }, ...options];
}

/**
 * Docket options plus the loading/error presentation for a `FormSelect`. Shared
 * so every docket dropdown behaves identically when the external service is slow
 * or down (rather than silently rendering an empty list).
 */
export function useDocketSelect(): LookupSelectState {
  const { data, isLoading, isError } = useDockets();

  const options = useMemo(
    () => (data ?? []).map((d) => ({ value: d.id, label: d.name })),
    [data]
  );

  return {
    options,
    placeholder: isLoading
      ? "Loading dockets…"
      : isError
      ? "Couldn't load dockets"
      : "Select docket",
    disabled: isLoading || isError,
    error: isError
      ? "Dockets couldn't be loaded. Try reloading the page."
      : undefined,
  };
}

/** Entity options plus loading/error presentation for a `FormSelect`. */
export function useEntitySelect(): LookupSelectState {
  const { data, isLoading, isError } = useGlobalEntities();

  const options = useMemo(
    () => (data ?? []).map((e) => ({ value: e.id, label: e.name })),
    [data]
  );

  return {
    options,
    placeholder: isLoading
      ? "Loading entities…"
      : isError
      ? "Couldn't load entities"
      : "Select entity",
    disabled: isLoading || isError,
    error: isError
      ? "Entities couldn't be loaded. Try reloading the page."
      : undefined,
  };
}
