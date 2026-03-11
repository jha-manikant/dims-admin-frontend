import { cn } from "@/lib/utils";
import * as React from "react";
import { Column } from "./types";
import { Typography } from "../../ui/typography";
import { TableHeader } from "./TableHeader";
import { getColumnWidthString } from "@/utils/columnWidth";

export interface ExpandedRowContentProps {
  expandedColumns: Column<Record<string, unknown>>[];
  expandedData: Record<string, unknown>[];
}

export function ExpandedRowContent({
  expandedColumns,
  expandedData,
}: ExpandedRowContentProps) {
  return (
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
                      const expandedColumnWidth = getColumnWidthString(
                        expandedColumn,
                        {}
                      );
                      return (
                        <div
                          key={expandedColumn.key}
                          className={cn(
                            "py-2 px-4 flex items-center",
                            expandedColumn.className
                          )}
                          style={{
                            width: expandedColumnWidth,
                            minWidth: expandedColumn.minWidth || "120px",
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
                              color="default"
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
  );
}
