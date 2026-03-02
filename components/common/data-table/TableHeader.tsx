import { Checkbox } from "@/components/ui/checkbox";
import { cn } from "@/lib/utils";
import {
  ArrowDownUp,
  ArrowDownWideNarrow,
  ArrowUpNarrowWide,
  Check,
  Minus,
  Search,
  X,
} from "lucide-react";
import * as React from "react";
import { SortDirection, TableHeaderProps } from "./types";
import {
  getColumnWidth,
  getColumnWidthString,
  parseWidth,
} from "@/utils/columnWidth";
import { SkeletonBar } from "./TableSkeleton";
import { Typography } from "../../ui/typography";
import FormDateInput from "../form/FormDateInput";
import { Input } from "../../ui/input";

export function TableHeader<T extends Record<string, unknown>>({
  columns,
  onSort,
  sortColumn,
  sortDirection,
  showCheckbox = true,
  selectAll = false,
  indeterminate = false,
  onSelectAll,
  showActions = true,
  className = "",
  pinnedState = {},
  onTogglePin,
  columnSearch = {},
  onColumnSearchChange,
  columnWidths = {},
  onColumnWidthChange,
  isLoading = false,
  disabled = false,
}: TableHeaderProps<T> & { isLoading?: boolean }) {
  const interactiveDisabled = isLoading || disabled;

  const handleSort = React.useCallback(
    (columnKey: string) => {
      if (!onSort || interactiveDisabled) return;

      // Cycle: asc → desc → null (unsorted) → asc → ...
      let newDirection: SortDirection = "asc";
      if (sortColumn === columnKey && sortDirection === "asc") {
        newDirection = "desc";
      } else if (sortColumn === columnKey && sortDirection === "desc") {
        newDirection = null;
      }

      onSort(columnKey, newDirection);
    },
    [onSort, sortColumn, sortDirection, interactiveDisabled]
  );

  const selectionColumnWidth = showCheckbox ? 48 : 0;
  const actionsColumnWidth = showActions ? 48 : 0;

  // Calculate left offsets for pinned columns
  const leftOffsets = React.useMemo(() => {
    let runningLeft = selectionColumnWidth;
    const offsets = new Map<string, number>();
    columns.forEach((column) => {
      if (pinnedState[column.key] === "left") {
        offsets.set(column.key, runningLeft);
        runningLeft += getColumnWidth(column, columnWidths);
      }
    });
    return offsets;
  }, [columns, pinnedState, columnWidths, selectionColumnWidth]);

  // Calculate right offsets for pinned columns
  const rightOffsets = React.useMemo(() => {
    let runningRight = actionsColumnWidth;
    const offsets = new Map<string, number>();
    [...columns].reverse().forEach((column) => {
      if (pinnedState[column.key] === "right") {
        offsets.set(column.key, runningRight);
        runningRight += getColumnWidth(column, columnWidths);
      }
    });
    return offsets;
  }, [columns, pinnedState, columnWidths, actionsColumnWidth]);

  function HeaderCheckbox({
    selectAll,
    indeterminate,
    onSelectAll,
    disabled: checkboxDisabled,
  }: {
    selectAll: boolean;
    indeterminate: boolean;
    onSelectAll?: (checked: boolean) => void;
    disabled?: boolean;
  }) {
    const ref = React.useRef<HTMLInputElement>(null);
    React.useEffect(() => {
      if (ref.current) ref.current.indeterminate = indeterminate;
    }, [indeterminate]);
    const isChecked = selectAll;
    const showIndeterminate = indeterminate && !selectAll;
    return (
      <label
        className={cn(
          "relative inline-flex items-center justify-center h-5 w-5",
          checkboxDisabled ? "cursor-not-allowed opacity-60" : "cursor-pointer"
        )}
      >
        <Checkbox
          ref={ref}
          checked={isChecked}
          onChange={(e) => !checkboxDisabled && onSelectAll?.(e.target.checked)}
          disabled={checkboxDisabled}
          className={cn(
            "appearance-none h-3.5 w-3.5 rounded border-2 relative z-0 focus:ring-0 focus:ring-offset-0",
            !checkboxDisabled && "cursor-pointer",
            isChecked || showIndeterminate
              ? "bg-secondary border-secondary"
              : "bg-transparent border-gray"
          )}
        />
        {isChecked && (
          <Check
            className="absolute h-3 w-3 text-white pointer-events-none z-10"
            strokeWidth={3.5}
          />
        )}
        {showIndeterminate && (
          <Minus
            className="absolute h-3 w-3 text-white pointer-events-none z-10"
            strokeWidth={3.5}
          />
        )}
      </label>
    );
  }

  const handleResizeStart = React.useCallback(
    (
      event: React.PointerEvent<HTMLDivElement>,
      column: (typeof columns)[0]
    ) => {
      event.preventDefault();
      event.stopPropagation();
      const startX = event.clientX;
      const currentWidth = getColumnWidth(column, columnWidths);
      const minWidth = parseWidth(column.minWidth, 120);
      const maxWidth = parseWidth(column.maxWidth, Number.POSITIVE_INFINITY);

      const handlePointerMove = (moveEvent: PointerEvent) => {
        const delta = moveEvent.clientX - startX;
        const nextWidth = Math.min(
          Math.max(currentWidth + delta, minWidth),
          maxWidth
        );
        onColumnWidthChange?.(column.key, nextWidth);
      };

      const handlePointerUp = () => {
        document.removeEventListener("pointermove", handlePointerMove);
        document.removeEventListener("pointerup", handlePointerUp);
      };

      document.addEventListener("pointermove", handlePointerMove);
      document.addEventListener("pointerup", handlePointerUp);
    },
    [columnWidths, onColumnWidthChange]
  );

  return (
    <div className={cn("bg-[#F4F6F8] border-y border-white", className)}>
      <div className="flex items-stretch relative w-full overflow-visible">
        {showCheckbox && (
          <div
            className="px-3 py-2 flex items-center justify-center flex-shrink-0 sticky left-0 z-50 bg-[#F4F6F8] self-stretch border-r border-white"
            style={{
              minWidth: selectionColumnWidth,
              width: selectionColumnWidth,
              position: "sticky",
              left: 0,
            }}
          >
            {isLoading ? (
              <SkeletonBar className="h-4 w-4 rounded" />
            ) : (
              <HeaderCheckbox
                selectAll={selectAll}
                indeterminate={indeterminate}
                onSelectAll={onSelectAll}
                disabled={disabled}
              />
            )}
          </div>
        )}
        {columns.map((column) => {
          const isStringHeader = typeof column.header === "string";
          const pinDirection = pinnedState[column.key] ?? null;
          const columnWidth = getColumnWidthString(column, columnWidths);

          const columnStyle: React.CSSProperties = {
            width: columnWidth,
            minWidth: column.minWidth || "120px",
            maxWidth: column.maxWidth || undefined,
            flexGrow: column.width ? 0 : 1,
            flexShrink: 0,
            backgroundColor: "#F4F6F8",
            boxSizing: "border-box",
          };

          if (pinDirection === "left") {
            columnStyle.position = "sticky";
            columnStyle.left =
              leftOffsets.get(column.key) ?? selectionColumnWidth;
            columnStyle.zIndex = 20;
            columnStyle.boxShadow = "2px 0 0 rgba(0,0,0,0.04)";
          } else if (pinDirection === "right") {
            columnStyle.position = "sticky";
            columnStyle.right =
              rightOffsets.get(column.key) ?? actionsColumnWidth;
            columnStyle.zIndex = 20;
            columnStyle.boxShadow = "-2px 0 0 rgba(0,0,0,0.04)";
          }

          return (
            <div
              key={column.key}
              className={cn(
                "py-3 px-3 flex flex-col gap-4 group relative",
                column.headerClassName
              )}
              style={columnStyle}
            >
              <div className="flex items-center gap-2">
                {column.sortable !== false && onSort && (
                  <button
                    onClick={() => handleSort(column.key)}
                    disabled={interactiveDisabled}
                    className={cn(
                      "flex hover:opacity-70 transition-opacity flex-shrink-0",
                      interactiveDisabled && "opacity-60 cursor-not-allowed"
                    )}
                    type="button"
                    aria-label={
                      sortColumn === column.key && sortDirection === "asc"
                        ? `Sorted by ${
                            isStringHeader ? column.header : column.key
                          } ascending. Click for descending.`
                        : sortColumn === column.key && sortDirection === "desc"
                        ? `Sorted by ${
                            isStringHeader ? column.header : column.key
                          } descending. Click for ascending.`
                        : `Sort by ${
                            isStringHeader ? column.header : column.key
                          }`
                    }
                  >
                    {sortColumn === column.key && sortDirection === "asc" ? (
                      <ArrowUpNarrowWide
                        className="h-4 w-4 text-secondary"
                        strokeWidth={2.5}
                        aria-hidden
                      />
                    ) : sortColumn === column.key &&
                      sortDirection === "desc" ? (
                      <ArrowDownWideNarrow
                        className="h-4 w-4 text-secondary"
                        strokeWidth={2.5}
                        aria-hidden
                      />
                    ) : (
                      <ArrowDownUp
                        className="h-4 w-4 text-primary"
                        strokeWidth={2.5}
                        aria-hidden
                      />
                    )}
                  </button>
                )}
                {isStringHeader ? (
                  <Typography
                    size="sm"
                    weight="semibold"
                    color="primary"
                    className="flex items-center gap-2 break-words flex-1 min-w-0"
                  >
                    {column.header}
                  </Typography>
                ) : (
                  <div className="break-words flex-1 min-w-0">
                    {column.header}
                  </div>
                )}
                {onTogglePin &&
                  !interactiveDisabled &&
                  column.key !== "actions" &&
                  column.key !== "" &&
                  pinDirection !== "none" && (
                    <button
                      type="button"
                      onClick={() => onTogglePin(column.key)}
                      className={cn(
                        "flex h-6 w-6 items-center justify-center rounded-lg border transition-colors flex-shrink-0 hover:scale-110 text-xs",
                        pinDirection === "left"
                          ? "border-none bg-[#81899753] text-primary"
                          : "border-[#81899761] text-primary hover:border-[#81899722] hover:bg-[#81899722]"
                      )}
                    >
                      📌
                    </button>
                  )}
              </div>
              {column.searchable && onColumnSearchChange && (
                <div
                  className={cn(
                    "w-full relative rounded-2xl",
                    column.searchType !== "date" && "border border-gray",
                    isLoading && "opacity-70"
                  )}
                >
                  {column.searchType === "date" ? (
                    <div className="relative flex items-center w-full min-w-0">
                      <FormDateInput
                        value={columnSearch[column.key] ?? ""}
                        onChange={(date) =>
                          onColumnSearchChange(
                            column.key,
                            date
                              ? `${date.getFullYear()}-${String(
                                  date.getMonth() + 1
                                ).padStart(2, "0")}-${String(
                                  date.getDate()
                                ).padStart(2, "0")}`
                              : ""
                          )
                        }
                        placeholder={`Select ${
                          isStringHeader ? String(column.header) : column.key
                        }`}
                        disabled={isLoading}
                        containerClassName="w-full min-w-0"
                        inputClassName="text-xs placeholder:text-gray text-primary w-full"
                      />
                      {columnSearch[column.key] && (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            onColumnSearchChange(column.key, "");
                          }}
                          disabled={isLoading}
                          className="absolute right-2 top-1/2 -translate-y-1/2 h-4 w-4 flex items-center justify-center rounded-full hover:bg-gray/20 transition-colors z-10"
                          aria-label={`Clear ${
                            isStringHeader ? String(column.header) : column.key
                          } search`}
                        >
                          <X
                            className="h-3 w-3 text-secondary transition-colors hover:text-primary"
                            strokeWidth={2.5}
                          />
                        </button>
                      )}
                    </div>
                  ) : (
                    <>
                      <Search
                        className={cn(
                          "absolute left-3 top-1/2 transform -translate-y-1/2 h-3.5 w-3.5 text-primary",
                          isLoading && "text-gray"
                        )}
                        strokeWidth={2.5}
                      />
                      <Input
                        type="text"
                        value={columnSearch[column.key] ?? ""}
                        onChange={(e) =>
                          onColumnSearchChange(column.key, e.target.value)
                        }
                        placeholder={`Search ${
                          isStringHeader ? String(column.header) : column.key
                        }`}
                        disabled={isLoading}
                        className="h-8 w-full pl-8 pr-8 bg-transparent rounded-2xl border-none text-xs placeholder:text-gray text-primary focus:outline-none focus:ring-2 focus:ring-secondary focus:border-secondary"
                        aria-label={`Search ${
                          isStringHeader ? String(column.header) : column.key
                        }`}
                      />
                      {columnSearch[column.key] && (
                        <button
                          type="button"
                          onClick={() => onColumnSearchChange(column.key, "")}
                          disabled={isLoading}
                          className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 flex items-center justify-center rounded-full hover:bg-gray/20 transition-colors"
                          aria-label={`Clear ${
                            isStringHeader ? String(column.header) : column.key
                          } search`}
                        >
                          <X
                            className="h-3 w-3 text-secondary transition-colors  hover:text-primary"
                            strokeWidth={2.5}
                          />
                        </button>
                      )}
                    </>
                  )}
                </div>
              )}
              {onColumnWidthChange && (
                <div
                  role="presentation"
                  onPointerDown={(e) => handleResizeStart(e, column)}
                  className="absolute right-0 top-0 h-full w-2 cursor-col-resize select-none py-3 opacity-0 group-hover:opacity-100 transition-opacity"
                >
                  <div className="h-full w-[1px] bg-transparent group-hover:bg-secondary/30"></div>
                </div>
              )}
            </div>
          );
        })}
        {showActions && (
          <div
            className="w-12 px-4 py-3 flex items-start justify-center flex-shrink-0 sticky right-0 z-50 bg-[#F4F6F8] border-l border-white"
            style={{
              minWidth: actionsColumnWidth,
              width: actionsColumnWidth,
              position: "sticky",
              right: 0,
            }}
          >
            <Typography size="md" weight="semibold" color="primary">
              Actions
            </Typography>
          </div>
        )}
      </div>
    </div>
  );
}
