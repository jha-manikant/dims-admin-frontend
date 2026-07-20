import * as React from "react";
import { Column } from "../types";
import { getColumnHeaderName } from "../dataTableUtils";

export interface UseColumnVisibilityReturn<T> {
  visibleColumns: Set<string>;
  visibleColumnsList: Column<T>[];
  handleColumnVisibilityToggle: (columnKey: string, isVisible: boolean) => void;
}

function deriveStorageKey(
  title: string | undefined,
  storageKeyOverride?: string
): string {
  const baseKey = storageKeyOverride
    ? `customTable_${storageKeyOverride}`
    : title
    ? `customTable_${title.replace(/\s+/g, "_")}`
    : "customTable_default";
  return `${baseKey}_visibleColumns`;
}

export function useColumnVisibility<T extends Record<string, unknown>>(
  columns: Column<T>[],
  title: string | undefined,
  storageKeyOverride?: string,
  /** When false, all columns are always shown and nothing is read/written to storage. */
  enabled: boolean = true
): UseColumnVisibilityReturn<T> {
  const storageKey = React.useMemo(
    () => deriveStorageKey(title, storageKeyOverride),
    [title, storageKeyOverride]
  );

  const keyToHeaderMap = React.useMemo(() => {
    const map = new Map<string, string>();
    columns.forEach((col) => {
      map.set(col.key, getColumnHeaderName(col));
    });
    return map;
  }, [columns]);

  const [visibleColumns, setVisibleColumns] = React.useState<Set<string>>(() => {
    if (enabled && typeof window !== "undefined") {
      try {
        const stored = localStorage.getItem(
          deriveStorageKey(title, storageKeyOverride)
        );
        if (stored) {
          const parsed = JSON.parse(stored) as string[];
          const storedSet = new Set(parsed);
          const headerToKeyMap = new Map<string, string>();
          columns.forEach((col) => {
            headerToKeyMap.set(getColumnHeaderName(col), col.key);
          });
          const validStored = new Set<string>();
          storedSet.forEach((headerName) => {
            const columnKey = headerToKeyMap.get(headerName);
            if (columnKey) validStored.add(columnKey);
          });
          if (validStored.size > 0) {
            if (columns.some((c) => c.key === "actions")) {
              validStored.add("actions");
            }
            return validStored;
          }
        }
      } catch (error) {
        console.error("Error loading column visibility from localStorage:", error);
      }
    }
    return new Set(columns.map((col) => col.key));
  });

  // Persist to localStorage whenever visible columns change
  React.useEffect(() => {
    if (enabled && typeof window !== "undefined") {
      try {
        const headerNames = Array.from(visibleColumns)
          .map((key) => keyToHeaderMap.get(key))
          .filter((name): name is string => name !== undefined);
        localStorage.setItem(storageKey, JSON.stringify(headerNames));
      } catch (error) {
        console.error("Error saving column visibility to localStorage:", error);
      }
    }
  }, [visibleColumns, storageKey, keyToHeaderMap, enabled]);

  // Sync visible columns when the columns prop changes
  const prevColumnsRef = React.useRef<Column<T>[]>([]);
  React.useEffect(() => {
    setVisibleColumns((prev) => {
      const next = new Set(prev);
      const columnKeys = new Set(columns.map((col) => col.key));
      const prevColumnKeys = new Set(prevColumnsRef.current.map((col) => col.key));
      const isFirstRun = prevColumnsRef.current.length === 0;

      const keysChanged =
        columnKeys.size !== prevColumnKeys.size ||
        [...columnKeys].some((key) => !prevColumnKeys.has(key)) ||
        [...prevColumnKeys].some((key) => !columnKeys.has(key));

      if (!isFirstRun && !keysChanged) {
        prevColumnsRef.current = columns;
        return prev;
      }

      const currentHeaderToKeyMap = new Map<string, string>();
      columns.forEach((col) => {
        currentHeaderToKeyMap.set(getColumnHeaderName(col), col.key);
      });

      // Remove keys that no longer exist
      prev.forEach((key) => {
        if (!columnKeys.has(key)) next.delete(key);
      });

      if (isFirstRun) {
        if (typeof window !== "undefined") {
          try {
            const stored = localStorage.getItem(
          deriveStorageKey(title, storageKeyOverride)
        );
            if (stored) {
              const parsed = JSON.parse(stored) as string[];
              const storedSet = new Set(parsed);
              const validStored = new Set<string>();
              storedSet.forEach((headerName) => {
                const colKey = currentHeaderToKeyMap.get(headerName);
                if (colKey && columnKeys.has(colKey)) validStored.add(colKey);
              });
              if (validStored.size > 0 || storedSet.size === 0) {
                if (validStored.size === 0 && columnKeys.size > 0) {
                  const firstColumn = columns[0];
                  if (firstColumn) validStored.add(firstColumn.key);
                }
                if (columns.some((c) => c.key === "actions")) {
                  validStored.add("actions");
                }
                next.clear();
                validStored.forEach((key) => next.add(key));
                prevColumnsRef.current = columns;
                return next;
              }
            }
          } catch {}
        }
      }

      // Add brand-new columns to visible
      columns.forEach((col) => {
        if (!prevColumnKeys.has(col.key) && !next.has(col.key)) {
          next.add(col.key);
        }
      });

      if (columns.some((c) => c.key === "actions") && !next.has("actions")) {
        next.add("actions");
      }

      prevColumnsRef.current = columns;
      return next;
    });
  }, [columns, title, storageKeyOverride]);

  const handleColumnVisibilityToggle = React.useCallback(
    (columnKey: string, isVisible: boolean) => {
      setVisibleColumns((prev) => {
        const next = new Set(prev);
        if (isVisible) {
          next.add(columnKey);
        } else {
          const visibleCount = Array.from(prev).filter((key) =>
            columns.some((col) => col.key === key && col.key !== "actions")
          ).length;
          if (visibleCount > 1) {
            next.delete(columnKey);
          }
        }
        if (columns.some((c) => c.key === "actions")) {
          next.add("actions");
        }
        return new Set(next);
      });
    },
    [columns]
  );

  const visibleColumnsList = React.useMemo(
    () =>
      enabled ? columns.filter((col) => visibleColumns.has(col.key)) : columns,
    [columns, visibleColumns, enabled]
  );

  return { visibleColumns, visibleColumnsList, handleColumnVisibilityToggle };
}
