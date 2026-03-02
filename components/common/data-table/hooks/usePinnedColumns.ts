import * as React from "react";
import { Column, PinDirection } from "../types";

export interface UsePinnedColumnsReturn {
  pinnedState: Record<string, PinDirection>;
  pinnedOrder: string[];
  handleTogglePin: (columnKey: string) => void;
}

export function usePinnedColumns<T extends Record<string, unknown>>(
  columns: Column<T>[]
): UsePinnedColumnsReturn {
  const [pinnedState, setPinnedState] = React.useState<
    Record<string, "left" | "right" | "none" | null>
  >(() => {
    const initial: Record<string, "left" | "right" | "none" | null> = {};
    columns.forEach((column) => {
      if (column.pinned) {
        initial[column.key] = column.pinned;
      }
      if (column.key === "actions" && !column.pinned) {
        initial[column.key] = "right";
      }
    });
    return initial;
  });

  const [pinnedOrder, setPinnedOrder] = React.useState<string[]>(() => {
    return columns
      .filter(
        (col) =>
          (col.pinned === "left" ||
            col.pinned === "right" ||
            col.key === "actions") &&
          col.pinned !== "none"
      )
      .map((col) => col.key);
  });

  React.useEffect(() => {
    setPinnedState((prev) => {
      const next = { ...prev };
      let hasChanges = false;

      columns.forEach((column) => {
        if (column.pinned && prev[column.key] !== column.pinned) {
          next[column.key] = column.pinned;
          hasChanges = true;
        }
        if (column.key === "actions" && next[column.key] !== "right") {
          next[column.key] = "right";
          hasChanges = true;
        }
      });

      Object.keys(prev).forEach((key) => {
        if (!columns.find((col) => col.key === key)) {
          delete next[key];
          hasChanges = true;
        }
      });

      return hasChanges ? next : prev;
    });
  }, [columns]);

  const handleTogglePin = React.useCallback((columnKey: string) => {
    setPinnedState((prev) => {
      const isPinned = prev[columnKey] === "left";
      const next = { ...prev };

      if (isPinned) {
        next[columnKey] = null;
        setPinnedOrder((order) => order.filter((key) => key !== columnKey));
      } else {
        next[columnKey] = "left";
        setPinnedOrder((order) =>
          order.includes(columnKey) ? order : [...order, columnKey]
        );
      }
      return next;
    });
  }, []);

  return { pinnedState, pinnedOrder, handleTogglePin };
}
