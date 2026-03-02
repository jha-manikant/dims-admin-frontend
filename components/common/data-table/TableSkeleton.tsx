import { cn } from "@/lib/utils";
import * as React from "react";
import { Column, PinDirection } from "./types";
import { getColumnWidth } from "@/utils/columnWidth";

const SKELETON_ROW_COUNT = 10;

export function SkeletonBar({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        "rounded-md min-h-[14px] w-full overflow-hidden relative",
        "bg-dark-gray animate-pulse",
        "table-skeleton-bar",
        className
      )}
    >
      <div className="absolute inset-0 table-skeleton-shimmer" aria-hidden />
    </div>
  );
}

export interface TableSkeletonProps<T extends Record<string, unknown>> {
  columns: Column<T>[];
  columnWidths: Record<string, number>;
  showCheckbox?: boolean;
  showActions?: boolean;
  pinnedState?: Record<string, PinDirection>;
  leftOffsets?: Map<string, number>;
  rightOffsets?: Map<string, number>;
  rowCount?: number;
  className?: string;
}

export function TableSkeleton<T extends Record<string, unknown>>({
  columns,
  columnWidths,
  showCheckbox = true,
  showActions = true,
  pinnedState = {},
  leftOffsets = new Map(),
  rightOffsets = new Map(),
  rowCount = SKELETON_ROW_COUNT,
  className,
}: TableSkeletonProps<T>) {
  return (
    <div role="status" aria-label="Loading table content" className="contents">
      <style>{`
        .table-skeleton-bar {
          background-color: var(--dark-gray);
        }
        .table-skeleton-shimmer {
          background: linear-gradient(
            90deg,
            transparent 0%,
            color-mix(in srgb, var(--secondary) 12%, transparent) 50%,
            transparent 100%
          );
          animation: table-skeleton-shimmer 1.8s ease-in-out infinite;
        }
        @keyframes table-skeleton-shimmer {
          0% { transform: translateX(-100%); }
          100% { transform: translateX(100%); }
        }
      `}</style>
      {Array.from({ length: rowCount }, (_, rowIndex) => (
        <div
          key={rowIndex}
          className={cn(
            "flex items-stretch w-full min-w-0 border-b border-white bg-foreground",
            rowIndex === rowCount - 1 && "border-b-0",
            className
          )}
        >
          {showCheckbox && (
            <div
              className="px-3 py-2 flex items-center justify-center flex-shrink-0 sticky left-0 z-40 bg-foreground"
              style={{
                minWidth: 48,
                width: 48,
                position: "sticky",
                left: 0,
              }}
            >
              <SkeletonBar className="h-4 w-4 rounded" />
            </div>
          )}
          {columns.map((column) => {
            const pinDirection = pinnedState[column.key] ?? null;
            const columnWidth = getColumnWidth(column, columnWidths);
            const columnStyle: React.CSSProperties = {
              width: `${columnWidth}px`,
              minWidth: column.minWidth || "120px",
              maxWidth: column.maxWidth || undefined,
              flexGrow: column.width ? 0 : 1,
              flexShrink: 0,
              boxSizing: "border-box",
            };
            if (pinDirection === "left") {
              columnStyle.position = "sticky";
              columnStyle.left =
                leftOffsets.get(column.key) ?? (showCheckbox ? 48 : 0);
              columnStyle.zIndex = 20;
              columnStyle.boxShadow = "2px 0 0 var(--dark-gray)";
            } else if (pinDirection === "right") {
              columnStyle.position = "sticky";
              columnStyle.right =
                rightOffsets.get(column.key) ?? (showActions ? 48 : 0);
              columnStyle.zIndex = 20;
              columnStyle.boxShadow = "-2px 0 0 var(--dark-gray)";
            }
            return (
              <div
                key={column.key}
                className="py-3 px-3 flex flex-col gap-2 justify-center bg-foreground min-w-0"
                style={columnStyle}
              >
                <SkeletonBar className="max-w-[80%] p-2" />
              </div>
            );
          })}
          {showActions && (
            <div
              className="px-4 py-3 flex items-center justify-center flex-shrink-0 sticky right-0 z-40 border-l border-dark-gray bg-foreground"
              style={{
                minWidth: 48,
                width: 48,
                position: "sticky",
                right: 0,
              }}
            >
              <SkeletonBar className="h-8 w-8 rounded" />
            </div>
          )}
        </div>
      ))}
    </div>
  );
}
