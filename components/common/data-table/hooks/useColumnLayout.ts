import * as React from "react";
import { Column, PinDirection } from "../types";
import { getColumnWidth } from "@/utils/columnWidth";

export interface UseColumnLayoutReturn<T> {
  reorderedColumns: Column<T>[];
  columnsForDisplay: Column<T>[];
  leftOffsets: Map<string, number>;
  rightOffsets: Map<string, number>;
}

export function useColumnLayout<T extends Record<string, unknown>>(
  visibleColumnsList: Column<T>[],
  pinnedState: Record<string, PinDirection>,
  pinnedOrder: string[],
  columnWidths: Record<string, number>,
  showCheckbox: boolean,
  showActions: boolean,
  hasActionsColumn: boolean,
  isEmpty: boolean
): UseColumnLayoutReturn<T> {
  const reorderedColumns = React.useMemo(() => {
    const leftPinned: Column<T>[] = [];
    const unpinned: Column<T>[] = [];
    const rightPinned: Column<T>[] = [];
    const processed = new Set<string>();
    const columnMap = new Map(visibleColumnsList.map((col) => [col.key, col]));

    pinnedOrder.forEach((key) => {
      const column = columnMap.get(key);
      if (column && pinnedState[key] === "left") {
        leftPinned.push(column);
        processed.add(key);
      }
    });

    visibleColumnsList.forEach((column) => {
      if (processed.has(column.key)) return;
      const pinDirection = pinnedState[column.key] ?? null;
      if (pinDirection === "left") leftPinned.push(column);
      else if (pinDirection === "right") rightPinned.push(column);
      else unpinned.push(column);
      processed.add(column.key);
    });

    return [...leftPinned, ...unpinned, ...rightPinned];
  }, [visibleColumnsList, pinnedState, pinnedOrder]);

  const columnsForDisplay = React.useMemo(
    () =>
      isEmpty
        ? reorderedColumns.filter((col) => col.key !== "actions")
        : reorderedColumns,
    [isEmpty, reorderedColumns]
  );

  const leftOffsets = React.useMemo(() => {
    let runningLeft = showCheckbox ? 48 : 0;
    const offsets = new Map<string, number>();
    reorderedColumns.forEach((column) => {
      if (pinnedState[column.key] === "left") {
        offsets.set(column.key, runningLeft);
        runningLeft += getColumnWidth(column, columnWidths);
      }
    });
    return offsets;
  }, [reorderedColumns, pinnedState, columnWidths, showCheckbox]);

  const rightOffsets = React.useMemo(() => {
    let runningRight = showActions && !hasActionsColumn && !isEmpty ? 48 : 0;
    const offsets = new Map<string, number>();
    [...reorderedColumns].reverse().forEach((column) => {
      if (pinnedState[column.key] === "right") {
        offsets.set(column.key, runningRight);
        runningRight += getColumnWidth(column, columnWidths);
      }
    });
    return offsets;
  }, [reorderedColumns, pinnedState, columnWidths, showActions, hasActionsColumn, isEmpty]);

  return { reorderedColumns, columnsForDisplay, leftOffsets, rightOffsets };
}
