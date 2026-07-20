"use client";

import * as React from "react";
import {
  DataPointMappingEntity,
  mappingsDummyData,
} from "@/lib/dims/mappings";

interface DataPointMappingsContextType {
  mappings: DataPointMappingEntity[];
  /** Insert a new mapping or replace an existing one (matched by id). */
  upsertMapping: (mapping: DataPointMappingEntity) => void;
  deleteMapping: (id: string) => void;
  /** Mappings for a docket value, newest first — drives Data Transfer Template Step 3. */
  getMappingsForDocket: (docketType?: string) => DataPointMappingEntity[];
}

const DataPointMappingsContext = React.createContext<
  DataPointMappingsContextType | undefined
>(undefined);

/**
 * Cross-route store for data-point mappings. Mounted in {@link Providers} so both
 * the Map Data Points page (`/manage-data-points`) and the Data Transfer Template
 * wizard (`/data-transfer-template`) read/write the same list, and mappings saved
 * on one survive client-side navigation to the other.
 *
 * In-memory only for now — `upsertMapping`/`deleteMapping` and the dummy seed are
 * the entire backend seam (swap to react-query + API later).
 */
export function DataPointMappingsProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [mappings, setMappings] =
    React.useState<DataPointMappingEntity[]>(mappingsDummyData);

  const upsertMapping = React.useCallback((mapping: DataPointMappingEntity) => {
    setMappings((prev) =>
      prev.some((m) => m.id === mapping.id)
        ? prev.map((m) => (m.id === mapping.id ? mapping : m))
        : [mapping, ...prev]
    );
  }, []);

  const deleteMapping = React.useCallback((id: string) => {
    setMappings((prev) => prev.filter((m) => m.id !== id));
  }, []);

  const getMappingsForDocket = React.useCallback(
    (docketType?: string) =>
      docketType ? mappings.filter((m) => m.docketType === docketType) : [],
    [mappings]
  );

  const value = React.useMemo(
    () => ({ mappings, upsertMapping, deleteMapping, getMappingsForDocket }),
    [mappings, upsertMapping, deleteMapping, getMappingsForDocket]
  );

  return (
    <DataPointMappingsContext.Provider value={value}>
      {children}
    </DataPointMappingsContext.Provider>
  );
}

export function useDataPointMappings() {
  const context = React.useContext(DataPointMappingsContext);
  if (context === undefined) {
    throw new Error(
      "useDataPointMappings must be used within a DataPointMappingsProvider"
    );
  }
  return context;
}
