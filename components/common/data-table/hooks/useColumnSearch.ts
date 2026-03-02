import * as React from "react";
import { Column } from "../types";
import { useDebounce } from "@/hooks/useDebounce";

export interface UseColumnSearchReturn {
  columnSearch: Record<string, string>;
  handleColumnSearchChange: (columnKey: string, value: string) => void;
}

export function useColumnSearch<T extends Record<string, unknown>>(
  columns: Column<T>[],
  onColumnSearch: ((columnKey: string, value: string) => void) | undefined,
  onPageChange: ((page: number) => void) | undefined,
  resetPage: () => void
): UseColumnSearchReturn {
  const [columnSearch, setColumnSearch] = React.useState<Record<string, string>>({});

  const textOnlyColumnSearch = React.useMemo(() => {
    const textKeys = columns
      .filter((c) => c.searchable && c.searchType !== "date")
      .map((c) => c.key);
    return textKeys.reduce<Record<string, string>>((acc, key) => {
      if (key in columnSearch) acc[key] = columnSearch[key] ?? "";
      return acc;
    }, {});
  }, [columns, columnSearch]);

  const debouncedTextColumnSearch = useDebounce(textOnlyColumnSearch, 500);
  const isFirstFlush = React.useRef(true);

  React.useEffect(() => {
    if (isFirstFlush.current) {
      isFirstFlush.current = false;
      return;
    }
    Object.entries(debouncedTextColumnSearch).forEach(([key, value]) =>
      onColumnSearch?.(key, value)
    );
    resetPage();
  }, [debouncedTextColumnSearch, onColumnSearch, resetPage]);

  const handleColumnSearchChange = React.useCallback(
    (columnKey: string, value: string) => {
      setColumnSearch((prev) => ({ ...prev, [columnKey]: value }));
      const isDateColumn =
        columns.find((c) => c.key === columnKey)?.searchType === "date";
      if (isDateColumn) {
        onColumnSearch?.(columnKey, value);
        if (onPageChange) {
          onPageChange(1);
        } else {
          resetPage();
        }
      }
    },
    [columns, onColumnSearch, onPageChange, resetPage]
  );

  return { columnSearch, handleColumnSearchChange };
}
