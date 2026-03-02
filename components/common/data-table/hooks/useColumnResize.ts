import * as React from "react";
import { parseWidth } from "@/utils/columnWidth";
import { Column } from "../types";

export interface UseColumnResizeReturn {
  columnWidths: Record<string, number>;
  handleColumnWidthChange: (columnKey: string, width: number) => void;
}

export function useColumnResize<T extends Record<string, unknown>>(
  columns: Column<T>[]
): UseColumnResizeReturn {
  const [columnWidths, setColumnWidths] = React.useState<Record<string, number>>(() => {
    const initial: Record<string, number> = {};
    columns.forEach((column) => {
      if (column.width) {
        initial[column.key] = parseWidth(column.width);
      }
    });
    return initial;
  });

  const handleColumnWidthChange = React.useCallback(
    (columnKey: string, width: number) => {
      setColumnWidths((prev) => ({ ...prev, [columnKey]: width }));
    },
    []
  );

  return { columnWidths, handleColumnWidthChange };
}
