"use client";

import { cn } from "@/lib/utils";
import { Columns } from "lucide-react";
import * as React from "react";
import { IconCheckbox } from "../IconCheckbox";
import { Button } from "../../ui/button";
import { Popover } from "../../ui/popover";
import { Typography } from "../../ui/typography";
import { Column } from "./types";

export interface ColumnSelectorProps<T> {
  columns: Column<T>[];
  visibleColumns: Set<string>;
  onColumnVisibilityToggle: (columnKey: string, isVisible: boolean) => void;
  disabled?: boolean;
}

export function ColumnSelector<T extends Record<string, unknown>>({
  columns,
  visibleColumns,
  onColumnVisibilityToggle,
  disabled = false,
}: ColumnSelectorProps<T>) {
  const [open, setOpen] = React.useState(false);
  const filteredColumns = React.useMemo(
    () => columns.filter((column) => column.key !== "actions"),
    [columns]
  );

  // Memoize visibility map to ensure each column reads its own state
  const visibilityMap = React.useMemo(() => {
    const map = new Map<string, boolean>();
    filteredColumns.forEach((column) => {
      map.set(column.key, visibleColumns.has(column.key));
    });
    return map;
  }, [filteredColumns, visibleColumns]);

  const handleShowAll = () => {
    filteredColumns.forEach((column) => {
      if (!visibleColumns.has(column.key)) {
        onColumnVisibilityToggle(column.key, true);
      }
    });
  };

  const handleReset = () => {
    if (filteredColumns.length === 0) return;
    const keepKey =
      filteredColumns.find((c) => visibleColumns.has(c.key))?.key ??
      filteredColumns[0].key;

    onColumnVisibilityToggle(keepKey, true);
    filteredColumns.forEach((column) => {
      if (column.key !== keepKey) {
        onColumnVisibilityToggle(column.key, false);
      }
    });
  };

  return (
    <Popover
      open={open}
      onOpenChange={(next) => !disabled && setOpen(next)}
      align="right"
      side="bottom"
      trigger={
        <div className="relative" title="Show Columns">
          <Button
            variant="default"
            className={cn(
              "h-7 bg-transparent border border-gray rounded-xl text-primary px-3 flex items-center gap-2 hover:bg-light-green transition-colors",
              open && "bg-white hover:bg-white border-none"
            )}
            size="sm"
            disabled={disabled}
          >
            <Columns
              className={cn("h-3 w-3 text-primary", open && "text-secondary")}
            />
            <Typography size="xs" weight="semibold" color="primary">
              Columns
            </Typography>
          </Button>
        </div>
      }
      contentClassName="bg-white rounded-lg shadow-lg border border-darkGray p-4 min-w-[300px] max-w-[400px]"
    >
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <Typography size="md" weight="semibold" color="primary">
            Select Column
          </Typography>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={handleShowAll}
              className="h-8 px-3 text-xs bg-transparent border-none hover:text-dims-primary hover:bg-dims-primary/10"
            >
              Show All
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={handleReset}
              className="h-8 px-3 text-xs bg-transparent border-none hover:text-dims-primary hover:bg-dims-primary/10"
            >
              Reset
            </Button>
          </div>
        </div>
        <div className="space-y-1 max-h-[200px] overflow-y-auto scrollbar-custom">
          {filteredColumns.map((column) => {
            const isStringHeader = typeof column.header === "string";
            const columnLabel = isStringHeader ? column.header : column.key;
            const isVisible = visibilityMap.get(column.key) ?? false;

            return (
              <div
                key={column.key}
                className="flex items-center gap-3 hover:bg-dims-primary/10 py-2 rounded transition-colors"
              >
                <IconCheckbox
                  checked={isVisible}
                  onChange={(e) => {
                    e.stopPropagation();
                    e.preventDefault();
                    const checked = Boolean(e.target.checked);
                    onColumnVisibilityToggle(column.key, checked);
                  }}
                  onClick={(e) => {
                    e.stopPropagation();
                  }}
                />
                <Typography
                  size="sm"
                  weight="normal"
                  color="primary"
                  className="select-none pointer-events-none"
                >
                  {columnLabel}
                </Typography>
              </div>
            );
          })}
        </div>
      </div>
    </Popover>
  );
}
