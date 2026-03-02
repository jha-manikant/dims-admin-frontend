import { Column } from "@/components/common/data-table/types";

// Helper function to parse width values
export const parseWidth = (
  width: string | number | undefined,
  defaultWidth = 160
): number => {
  if (!width) return defaultWidth;
  if (typeof width === "number") return width;
  const parsed = parseInt(width.replace("px", "").replace("%", ""), 10);
  return isNaN(parsed) ? defaultWidth : parsed;
};

// Helper function to get column width
export const getColumnWidth = <T extends Record<string, unknown>>(
  column: Column<T>,
  columnWidths: Record<string, number>
): number => {
  return (
    columnWidths[column.key] ??
    parseWidth(column.width) ??
    parseWidth(column.minWidth) ??
    160
  );
};

// Helper function to get column width as string for styling
export const getColumnWidthString = <T extends Record<string, unknown>>(
  column: Column<T>,
  columnWidths: Record<string, number>
): string => {
  const width = getColumnWidth(column, columnWidths);
  return `${width}px`;
};
