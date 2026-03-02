import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { cn } from "@/lib/utils";
import { Check, ChevronDown, Ellipsis } from "lucide-react";
import * as React from "react";
import { TableBodyProps } from "./types";
import { Typography } from "../../ui/typography";
import { getColumnWidthString } from "@/utils/columnWidth";
import { TableHeader } from "./TableHeader";

export function TableBody<T extends Record<string, unknown>>({
  columns,
  data,
  rowKey,
  selectedRows = new Set(),
  onRowSelect,
  onRowAction,
  showCheckbox = true,
  showActions = true,
  emptyMessage = "No data available",
  className = "",
  pinnedState = {},
  columnWidths = {},
  leftOffsets,
  rightOffsets,
  selectionColumnWidth = 48,
  expandableRows = false,
  expandedRows = new Set(),
  onRowExpand,
  expandedColumns,
  getExpandedData,
}: TableBodyProps<T>) {
  const getRowId = React.useCallback(
    (row: T, index: number): string | number => {
      if (rowKey) return rowKey(row);
      return (row as { id?: string | number }).id ?? index;
    },
    [rowKey]
  );

  if (data.length === 0) {
    return (
      <div className="bg-white">
        <div className="px-4 py-6 text-center">
          <Typography size="sm" color="gray">
            {emptyMessage}
          </Typography>
        </div>
      </div>
    );
  }

  const actionsColumnWidth = showActions ? 48 : 0;

  return (
    <div>
      {data.map((row, rowIndex) => {
        const rowId = getRowId(row, rowIndex);
        const isSelected = selectedRows.has(rowId);
        const isExpanded = expandableRows && expandedRows.has(rowId);
        const rowBgColor = isSelected ? "#E9EDF0" : "#F4F6F8";
        const expandedData =
          expandableRows && getExpandedData ? getExpandedData(row) : [];

        return (
          <React.Fragment key={rowId}>
            <div
              className={cn(
                "flex items-stretch transition-colors border-b border-white",
                isSelected && "bg-[#E9EDF0]",
                !isSelected && "bg-[#F4F6F8]",
                rowIndex === data.length - 1 && "border-b-0",
                className
              )}
            >
              {showCheckbox && (
                <div
                  className="px-3 py-2 flex items-center justify-center flex-shrink-0 sticky left-0 z-40 border-r border-white"
                  style={{
                    minWidth: selectionColumnWidth,
                    width: selectionColumnWidth,
                    backgroundColor: rowBgColor,
                    position: "sticky",
                    left: 0,
                    boxShadow: "2px 0 0 rgba(0,0,0,0.02)",
                  }}
                >
                  <label className="relative inline-flex items-center justify-center cursor-pointer h-5 w-5">
                    <Checkbox
                      checked={isSelected}
                      onChange={(e) =>
                        onRowSelect?.(row, rowIndex, e.target.checked)
                      }
                      className={cn(
                        "cursor-pointer appearance-none h-3.5 w-3.5 rounded border-2 relative z-0 focus:ring-0 focus:ring-offset-0",
                        isSelected
                          ? "bg-secondary border-none"
                          : "bg-transparent border-gray"
                      )}
                    />
                    {isSelected && (
                      <Check
                        className="absolute h-3 w-3 text-white pointer-events-none z-10"
                        strokeWidth={2.5}
                      />
                    )}
                  </label>
                </div>
              )}
              {columns.map((column, colIndex) => {
                const pinDirection = pinnedState[column.key] ?? null;
                const columnWidth = getColumnWidthString(column, columnWidths);
                const isFirstColumn = colIndex === 0;

                const columnStyle: React.CSSProperties = {
                  width: columnWidth,
                  minWidth: column.minWidth || "120px",
                  maxWidth: column.maxWidth || undefined,
                  flexGrow: column.width ? 0 : 1,
                  flexShrink: 0,
                  backgroundColor: rowBgColor,
                  boxSizing: "border-box",
                };

                if (pinDirection === "left") {
                  columnStyle.position = "sticky";
                  columnStyle.left =
                    leftOffsets?.get(column.key) ?? selectionColumnWidth;
                  columnStyle.zIndex = 10;
                  columnStyle.boxShadow = "2px 0 0 rgba(0,0,0,0.02)";
                } else if (pinDirection === "right") {
                  columnStyle.position = "sticky";
                  columnStyle.right =
                    rightOffsets?.get(column.key) ?? actionsColumnWidth;
                  columnStyle.zIndex = 10;
                  columnStyle.boxShadow = "-2px 0 0 rgba(0,0,0,0.02)";
                }

                return (
                  <div
                    key={column.key}
                    className={cn(
                      "py-2 px-3 flex items-center",
                      column.className
                    )}
                    style={columnStyle}
                  >
                    {isFirstColumn && expandableRows && (
                      <button
                        onClick={() => onRowExpand?.(rowId, !isExpanded)}
                        className="flex items-center justify-center w-5 h-5 hover:bg-gray/20 rounded transition-colors mr-2 flex-shrink-0"
                        aria-label={isExpanded ? "Collapse" : "Expand"}
                      >
                        <ChevronDown
                          className={cn(
                            "w-4 h-4 text-primary transition-transform",
                            !isExpanded && "rotate-[-90deg]"
                          )}
                        />
                      </button>
                    )}
                    {column.render ? (
                      <div className="w-full break-words overflow-hidden text-ellipsis text-sm">
                        {column.render(row[column.key], row)}
                      </div>
                    ) : (
                      <Typography
                        size="sm"
                        color="primary"
                        weight="normal"
                        className="break-words overflow-hidden text-ellipsis"
                      >
                        {String(row[column.key] ?? "—")}
                      </Typography>
                    )}
                  </div>
                );
              })}
              {showActions && (
                <div
                  className="w-12 px-3 py-2 flex items-center justify-center flex-shrink-0 sticky right-0 z-40 border-l border-white"
                  style={{
                    minWidth: actionsColumnWidth,
                    width: actionsColumnWidth,
                    backgroundColor: rowBgColor,
                    boxShadow: "-2px 0 0 rgba(0,0,0,0.02)",
                    position: "sticky",
                    right: 0,
                  }}
                >
                  <Button
                    variant="ghost"
                    onClick={() => onRowAction?.(row, "menu")}
                    className="p-0.5 hover:bg-darkGray rounded transition-colors bg-transparent border-none"
                    aria-label="Row actions"
                  >
                    <Ellipsis className="h-3.5 w-3.5 text-gray" />
                  </Button>
                </div>
              )}
            </div>
            {isExpanded && expandedColumns && expandedData.length > 0 && (
              <div className="bg-white">
                <div className="overflow-x-auto">
                  <div className="relative w-full">
                    <div className="sticky top-0 z-40">
                      <TableHeader
                        columns={expandedColumns}
                        onSort={undefined}
                        sortColumn={undefined}
                        sortDirection={undefined}
                        showCheckbox={false}
                        showActions={false}
                        className="px-6"
                      />
                    </div>
                    <div>
                      {expandedData.map(
                        (
                          expandedRow: Record<string, unknown>,
                          expandedIndex: number
                        ) => {
                          const expandedRowId =
                            (expandedRow.id as string | number | undefined) ??
                            expandedIndex;
                          return (
                            <div
                              key={expandedRowId}
                              className="flex items-stretch transition-colors border-b border-white hover:bg-gray/5 bg-[#F4F6F8] px-6"
                            >
                              {expandedColumns.map((expandedColumn) => {
                                const expandedColumnWidth =
                                  getColumnWidthString(expandedColumn, {});
                                return (
                                  <div
                                    key={expandedColumn.key}
                                    className={cn(
                                      "py-2 px-4 flex items-center",
                                      expandedColumn.className
                                    )}
                                    style={{
                                      width: expandedColumnWidth,
                                      minWidth:
                                        expandedColumn.minWidth || "120px",
                                      flexGrow: expandedColumn.width ? 0 : 1,
                                      flexShrink: 0,
                                    }}
                                  >
                                    {expandedColumn.render ? (
                                      <div className="w-full break-words overflow-hidden text-ellipsis text-sm">
                                        {expandedColumn.render(
                                          expandedRow[expandedColumn.key],
                                          expandedRow
                                        )}
                                      </div>
                                    ) : (
                                      <Typography
                                        size="sm"
                                        color="primary"
                                        weight="normal"
                                        className="break-words overflow-hidden text-ellipsis"
                                      >
                                        {String(
                                          expandedRow[expandedColumn.key] ?? "—"
                                        )}
                                      </Typography>
                                    )}
                                  </div>
                                );
                              })}
                            </div>
                          );
                        }
                      )}
                    </div>
                  </div>
                </div>
              </div>
            )}
          </React.Fragment>
        );
      })}
    </div>
  );
}
