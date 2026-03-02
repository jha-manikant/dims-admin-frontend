"use client";

import { cn } from "@/lib/utils";
import { Filter } from "lucide-react";
import React, { useCallback, useEffect, useMemo, useRef } from "react";
import IconButton from "../IconButton";
import { Typography } from "../../ui/typography";
import { ColumnSelector } from "./ColumnSelector";
import ParticipantFilterBadges from "./ParticipantFilterBadges";
import { TableBody } from "./TableBody";
import { TableHeader } from "./TableHeader";
import { TablePagination } from "./TablePagination";
import { SkeletonBar, TableSkeleton } from "./TableSkeleton";
import { Column, SortDirection } from "./types";
import { useSelectedParticipantsSafe } from "@/contexts/SelectedParticipantsContext";
import FilterDropDown, { AppliedFilter } from "./FilterDropDown";
import { useDebounce } from "@/hooks/common/useDebounce";

const parseWidth = (
  width: string | number | undefined,
  defaultWidth = 160
): number => {
  if (!width) return defaultWidth;
  if (typeof width === "number") return width;
  const parsed = parseInt(width.replace("px", "").replace("%", ""), 10);
  return isNaN(parsed) ? defaultWidth : parsed;
};

const getColumnWidth = <T extends Record<string, unknown>>(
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

const getParticipantName = <T extends Record<string, unknown>>(
  row: T
): string => {
  if (typeof row.firstName === "string" || typeof row.lastName === "string") {
    return (
      `${(row.firstName as string) || ""} ${
        (row.lastName as string) || ""
      }`.trim() || "Unknown"
    );
  }
  if (typeof row.participantName === "string") return row.participantName;
  if (typeof row.name === "string") return row.name;
  if (typeof row.fullName === "string") return row.fullName;
  return "Unknown";
};

const getColumnHeaderName = <T extends Record<string, unknown>>(
  column: Column<T>
): string => {
  if (typeof column.header === "string") {
    return column.header;
  }
  return column.key;
};

export interface DataTableProps<T> {
  columns: Column<T>[];
  data: T[];
  onSort?: (columnKey: string, direction: SortDirection) => void;
  sortColumn?: string;
  sortDirection?: SortDirection;
  onRowSelect?: (selectedRows: T[]) => void;
  onRowAction?: (row: T, action: string) => void;
  itemsPerPage?: number;
  currentPage?: number;
  totalItems?: number;
  onPageChange?: (page: number) => void;
  onItemsPerPageChange?: (itemsPerPage: number) => void;
  className?: string;
  rowKey?: (row: T) => string | number;
  showCheckbox?: boolean;
  showActions?: boolean;
  emptyMessage?: string;
  itemsPerPageOptions?: number[];
  title?: string;
  selectedItemName?: string;
  onSearch?: (value: string) => void;
  onFilter?: () => void;
  searchPlaceholder?: string;
  clientPagination?: boolean;
  actionTop?: React.ReactNode[];
  actionBottom?: React.ReactNode[] | React.ReactNode;
  onColumnSearch?: (columnKey: string, value: string) => void;
  enableColumnResize?: boolean;
  showParticipantNames?: boolean;
  isLoading?: boolean;
  expandableRows?: boolean;
  expandedRows?: Set<string | number>;
  onRowExpand?: (rowId: string | number, isExpanded: boolean) => void;
  expandedColumns?: Column<Record<string, unknown>>[];
  getExpandedData?: (row: T) => Record<string, unknown>[];
  filterComponent?: React.ReactNode;
  onFilterClear?: () => void;
  appliedFilters?: AppliedFilter[];
  onRemoveFilter?: (key: string) => void;
}

export function DataTable<T extends Record<string, unknown>>({
  columns,
  data,
  onSort,
  sortColumn,
  sortDirection,
  onRowSelect,
  onRowAction,
  itemsPerPage: itemsPerPageProp = 10,
  currentPage: currentPageProp = 1,
  totalItems,
  onPageChange,
  onItemsPerPageChange,
  className,
  rowKey,
  showCheckbox = true,
  showActions = true,
  emptyMessage = "No data available",
  itemsPerPageOptions,
  title,
  selectedItemName = "item",
  onSearch,
  onFilter,
  searchPlaceholder = "Search",
  clientPagination = true,
  actionTop,
  actionBottom,
  onColumnSearch,
  enableColumnResize = true,
  showParticipantNames = true,
  isLoading = false,
  expandableRows = false,
  expandedRows: expandedRowsProp,
  onRowExpand,
  expandedColumns,
  getExpandedData,
  filterComponent,
  onFilterClear,
  appliedFilters = [],
  onRemoveFilter,
}: DataTableProps<T>) {
  const hasActionsColumn = React.useMemo(
    () => columns.some((c) => c.key === "actions"),
    [columns]
  );
  const [selectedRows, setSelectedRows] = React.useState<Set<string | number>>(
    new Set()
  );
  const [selectAll, setSelectAll] = React.useState(false);
  const [internalExpandedRows, setInternalExpandedRows] = React.useState<
    Set<string | number>
  >(new Set());
  const contextValue = useSelectedParticipantsSafe();
  const setContextParticipants = contextValue?.setParticipants;
  const removeContextParticipant = contextValue?.removeParticipant;
  const [searchValue, setSearchValue] = React.useState("");
  const [internalPage, setInternalPage] = React.useState(currentPageProp);
  const [internalItemsPerPage, setInternalItemsPerPage] =
    React.useState(itemsPerPageProp);
  const [showFilterDrawer, setShowFilterDrawer] = React.useState(false);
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
  const [columnSearch, setColumnSearch] = React.useState<
    Record<string, string>
  >({});

  const storageKey = React.useMemo(() => {
    const baseKey = title
      ? `customTable_${title.replace(/\s+/g, "_")}`
      : "customTable_default";
    return `${baseKey}_visibleColumns`;
  }, [title]);

  const keyToHeaderMap = React.useMemo(() => {
    const map = new Map<string, string>();
    columns.forEach((col) => {
      const headerName = getColumnHeaderName(col);
      map.set(col.key, headerName);
    });
    return map;
  }, [columns]);

  const [visibleColumns, setVisibleColumns] = React.useState<Set<string>>(
    () => {
      if (typeof window !== "undefined") {
        try {
          const baseKey = title
            ? `customTable_${title.replace(/\s+/g, "_")}`
            : "customTable_default";
          const key = `${baseKey}_visibleColumns`;
          const stored = localStorage.getItem(key);
          if (stored) {
            const parsed = JSON.parse(stored) as string[];
            const storedSet = new Set(parsed);
            const validStored = new Set<string>();
            const headerToKeyMapInline = new Map<string, string>();
            columns.forEach((col) => {
              const headerName = getColumnHeaderName(col);
              headerToKeyMapInline.set(headerName, col.key);
            });
            storedSet.forEach((headerName) => {
              const columnKey = headerToKeyMapInline.get(headerName);
              if (columnKey) {
                validStored.add(columnKey);
              }
            });
            if (validStored.size > 0) {
              if (columns.some((c) => c.key === "actions")) {
                validStored.add("actions");
              }
              return validStored;
            }
          }
        } catch (error) {
          console.error(
            "Error loading column visibility from localStorage:",
            error
          );
        }
      }
      return new Set(columns.map((col) => col.key));
    }
  );
  const [columnWidths, setColumnWidths] = React.useState<
    Record<string, number>
  >(() => {
    const initial: Record<string, number> = {};
    columns.forEach((column) => {
      if (column.width) {
        initial[column.key] = parseWidth(column.width);
      }
    });
    return initial;
  });
  const currentPage = onPageChange ? currentPageProp : internalPage;
  const itemsPerPage = onItemsPerPageChange
    ? itemsPerPageProp
    : internalItemsPerPage;
  const expandedRows = expandedRowsProp ?? internalExpandedRows;

  const handleRowExpand = React.useCallback(
    (rowId: string | number, isExpanded: boolean) => {
      if (onRowExpand) {
        onRowExpand(rowId, isExpanded);
      } else {
        setInternalExpandedRows((prev) => {
          const newExpanded = new Set(prev);
          if (isExpanded) {
            newExpanded.add(rowId);
          } else {
            newExpanded.delete(rowId);
          }
          return newExpanded;
        });
      }
    },
    [onRowExpand]
  );

  React.useEffect(() => {
    if (!onPageChange) {
      setInternalPage(currentPageProp);
    }
  }, [currentPageProp, onPageChange]);

  React.useEffect(() => {
    if (!onItemsPerPageChange) {
      setInternalItemsPerPage(itemsPerPageProp);
    }
  }, [itemsPerPageProp, onItemsPerPageChange]);

  const prevColumnsRef = React.useRef<Column<T>[]>([]);
  const hasLoadedFromStorageRef = React.useRef(false);

  React.useEffect(() => {
    if (typeof window !== "undefined" && !hasLoadedFromStorageRef.current) {
      try {
        const baseKey = title
          ? `customTable_${title.replace(/\s+/g, "_")}`
          : "customTable_default";
        const key = `${baseKey}_visibleColumns`;
        const stored = localStorage.getItem(key);
        if (stored) {
          hasLoadedFromStorageRef.current = true;
        }
      } catch {}
    }
  }, [title]);

  React.useEffect(() => {
    if (typeof window !== "undefined") {
      try {
        const headerNames = Array.from(visibleColumns)
          .map((key) => keyToHeaderMap.get(key))
          .filter(
            (headerName): headerName is string => headerName !== undefined
          );
        localStorage.setItem(storageKey, JSON.stringify(headerNames));
      } catch (error) {
        console.error("Error saving column visibility to localStorage:", error);
      }
    }
  }, [visibleColumns, storageKey, keyToHeaderMap]);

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

  React.useEffect(() => {
    setVisibleColumns((prev) => {
      const next = new Set(prev);
      const columnKeys = new Set(columns.map((col) => col.key));
      const prevColumnKeys = new Set(
        prevColumnsRef.current.map((col) => col.key)
      );
      const isFirstRun = prevColumnsRef.current.length === 0;

      const keysChanged =
        columnKeys.size !== prevColumnKeys.size ||
        [...columnKeys].some((key) => !prevColumnKeys.has(key)) ||
        [...prevColumnKeys].some((key) => !columnKeys.has(key));

      if (!isFirstRun && !keysChanged) {
        prevColumnsRef.current = columns;
        return prev;
      }

      const currentHeaderToKeyMap = new Map<string, string>();
      columns.forEach((col) => {
        const headerName = getColumnHeaderName(col);
        currentHeaderToKeyMap.set(headerName, col.key);
      });

      prev.forEach((key) => {
        if (!columnKeys.has(key)) {
          next.delete(key);
        }
      });

      if (isFirstRun) {
        if (typeof window !== "undefined") {
          try {
            const baseKey = title
              ? `customTable_${title.replace(/\s+/g, "_")}`
              : "customTable_default";
            const key = `${baseKey}_visibleColumns`;
            const stored = localStorage.getItem(key);
            if (stored) {
              const parsed = JSON.parse(stored) as string[];
              const storedSet = new Set(parsed);
              const validStored = new Set<string>();
              storedSet.forEach((headerName) => {
                const colKey = currentHeaderToKeyMap.get(headerName);
                if (colKey && columnKeys.has(colKey)) {
                  validStored.add(colKey);
                }
              });
              if (validStored.size > 0 || storedSet.size === 0) {
                if (validStored.size === 0 && columnKeys.size > 0) {
                  const firstColumn = columns[0];
                  if (firstColumn) {
                    validStored.add(firstColumn.key);
                  }
                }
                if (columns.some((c) => c.key === "actions")) {
                  validStored.add("actions");
                }
                next.clear();
                validStored.forEach((key) => next.add(key));
                prevColumnsRef.current = columns;
                return next;
              }
            }
          } catch {}
        }
      }

      columns.forEach((col) => {
        const isNewColumn = !prevColumnKeys.has(col.key);
        const isNotInVisible = !next.has(col.key);

        if (isNewColumn && isNotInVisible) {
          next.add(col.key);
        }
      });

      if (columns.some((c) => c.key === "actions") && !next.has("actions")) {
        next.add("actions");
      }

      prevColumnsRef.current = columns;

      return next;
    });
  }, [columns, title]);

  const handleSearchChange = React.useCallback(
    (value: string) => {
      setSearchValue(value);
      onSearch?.(value);
    },
    [onSearch]
  );

  const filteredData = React.useMemo(() => {
    if (!clientPagination) {
      return data;
    }

    const activeSearches = Object.entries(columnSearch).filter(([, value]) =>
      value.trim()
    );
    if (activeSearches.length === 0) return data;

    return data.filter((row) => {
      return activeSearches.every(([columnKey, searchValue]) => {
        const column = columns.find((col) => col.key === columnKey);
        if (!column) return true;

        let cellValue: unknown = row[columnKey];

        if (columnKey === "fullName" && !cellValue) {
          const firstName = (row.firstName as string) || "";
          const lastName = (row.lastName as string) || "";
          cellValue = `${firstName} ${lastName}`.trim();
        }

        if (column.render && cellValue) {
          try {
            const rendered = column.render(cellValue, row);
            if (typeof rendered === "string") cellValue = rendered;
          } catch {}
        }

        return String(cellValue ?? "")
          .toLowerCase()
          .includes(searchValue.toLowerCase());
      });
    });
  }, [data, columnSearch, columns, clientPagination]);

  const computedTotalItems = clientPagination
    ? filteredData.length
    : totalItems ?? filteredData.length;
  const totalPages = Math.max(
    1,
    Math.ceil(computedTotalItems / Math.max(itemsPerPage, 1))
  );
  const startIndex = (currentPage - 1) * itemsPerPage;
  const paginatedData = clientPagination
    ? filteredData.slice(startIndex, startIndex + itemsPerPage)
    : filteredData;

  const getRowId = React.useCallback(
    (row: T, index: number): string | number => {
      if (rowKey) return rowKey(row);
      return (row as { id?: string | number }).id ?? index;
    },
    [rowKey]
  );

  const handleSelectAll = React.useCallback(
    (checked: boolean) => {
      setSelectAll(checked);
      if (checked) {
        const allIds = new Set(
          filteredData.map((row, index) => getRowId(row, index))
        );
        setSelectedRows(allIds);
        onRowSelect?.(filteredData);
      } else {
        setSelectedRows(new Set());
        onRowSelect?.([]);
      }
    },
    [filteredData, getRowId, onRowSelect]
  );

  const handlePageChange = React.useCallback(
    (page: number) => {
      if (onPageChange) {
        onPageChange(page);
      } else {
        setInternalPage(page);
      }
    },
    [onPageChange]
  );

  const handleItemsPerPageChange = React.useCallback(
    (value: number) => {
      if (onItemsPerPageChange) {
        onItemsPerPageChange(value);
      } else {
        setInternalItemsPerPage(value);
        setInternalPage(1);
      }
    },
    [onItemsPerPageChange]
  );

  React.useEffect(() => {
    if (!clientPagination && isLoading) {
      return;
    }
    if (currentPage > totalPages && totalPages > 0) {
      handlePageChange(totalPages);
    }
  }, [currentPage, totalPages, handlePageChange, clientPagination, isLoading]);

  const displayTitle = React.useMemo(() => {
    const selectedCount = selectedRows.size;
    if (selectedCount > 0 && title) {
      const itemName =
        selectedCount === 1
          ? selectedItemName
          : selectedItemName.endsWith("s")
          ? selectedItemName
          : `${selectedItemName}s`;
      return `${selectedCount} ${itemName} selected`;
    }
    return title;
  }, [selectedRows.size, title, selectedItemName]);

  const handleRowSelect = React.useCallback(
    (row: T, index: number, checked: boolean) => {
      const id = getRowId(row, index);
      const newSelected = new Set(selectedRows);
      if (checked) {
        newSelected.add(id);
      } else {
        newSelected.delete(id);
      }
      setSelectedRows(newSelected);
      setSelectAll(
        newSelected.size === filteredData.length && filteredData.length > 0
      );

      if (onRowSelect) {
        const selectedData = filteredData.filter((_, idx) =>
          newSelected.has(getRowId(filteredData[idx], idx))
        );
        onRowSelect(selectedData);
      }
    },
    [selectedRows, filteredData, getRowId, onRowSelect]
  );

  const selectedParticipants = React.useMemo(() => {
    return filteredData
      .map((row, idx) => ({
        id: getRowId(row, idx),
        name: getParticipantName(row),
        row,
        index: idx,
      }))
      .filter((item) => selectedRows.has(item.id));
  }, [filteredData, selectedRows, getRowId]);

  React.useEffect(() => {
    if (setContextParticipants) {
      setContextParticipants(
        selectedParticipants.map((p) => {
          const clientId =
            (p.row.clientId as string | number | undefined) ??
            (p.row.clientID as string | number | undefined) ??
            (p.row.ClientId as string | number | undefined) ??
            (p.row.ClientID as string | number | undefined) ??
            p.id;

          return {
            clientId,
            id: p.id,
            name: p.name,
            row: p.row,
            index: p.index,
          };
        })
      );
    }
  }, [selectedParticipants, setContextParticipants]);

  const handleRemoveParticipant = React.useCallback(
    (participantId: string | number) => {
      const participant = selectedParticipants.find(
        (p) => p.id === participantId
      );
      if (participant) {
        handleRowSelect(participant.row, participant.index, false);
        if (removeContextParticipant) {
          removeContextParticipant(participantId);
        }
      }
    },
    [selectedParticipants, handleRowSelect, removeContextParticipant]
  );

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

  // Debounce only text-column search; date columns notify parent immediately.
  const textOnlyColumnSearch = useMemo(() => {
    const textKeys = columns
      .filter((c) => c.searchable && c.searchType !== "date")
      .map((c) => c.key);
    return textKeys.reduce<Record<string, string>>((acc, key) => {
      if (key in columnSearch) acc[key] = columnSearch[key] ?? "";
      return acc;
    }, {});
  }, [columns, columnSearch]);

  const debouncedTextColumnSearch = useDebounce(textOnlyColumnSearch, 500);
  const isFirstFlush = useRef(true);

  useEffect(() => {
    if (isFirstFlush.current) {
      isFirstFlush.current = false;
      return;
    }
    Object.entries(debouncedTextColumnSearch).forEach(([key, value]) =>
      onColumnSearch?.(key, value)
    );
    if (onPageChange) {
      onPageChange(1);
    } else {
      queueMicrotask(() => setInternalPage(1));
    }
  }, [debouncedTextColumnSearch, onColumnSearch, onPageChange]);

  const handleColumnSearchChange = useCallback(
    (columnKey: string, value: string) => {
      setColumnSearch((prev) => ({ ...prev, [columnKey]: value }));
      const isDateColumn =
        columns.find((c) => c.key === columnKey)?.searchType === "date";
      if (isDateColumn) {
        onColumnSearch?.(columnKey, value);
        if (onPageChange) {
          onPageChange(1);
        } else {
          setInternalPage(1);
        }
      }
    },
    [columns, onColumnSearch, onPageChange]
  );

  const handleColumnWidthChange = React.useCallback(
    (columnKey: string, width: number) => {
      setColumnWidths((prev) => ({ ...prev, [columnKey]: width }));
    },
    []
  );

  const handleColumnVisibilityToggle = React.useCallback(
    (columnKey: string, isVisible: boolean) => {
      setVisibleColumns((prev) => {
        const next = new Set(prev);
        if (isVisible) {
          next.add(columnKey);
        } else {
          const visibleCount = Array.from(prev).filter((key) =>
            columns.some((col) => col.key === key && col.key !== "actions")
          ).length;
          if (visibleCount > 1) {
            next.delete(columnKey);
          }
        }
        // Never allow the explicit actions column to disappear.
        if (columns.some((c) => c.key === "actions")) {
          next.add("actions");
        }
        return new Set(next);
      });
    },
    [columns]
  );

  const isEmpty = !isLoading && data.length === 0;

  const visibleColumnsList = React.useMemo(() => {
    return columns.filter((col) => visibleColumns.has(col.key));
  }, [columns, visibleColumns]);

  const reorderedColumns = React.useMemo(() => {
    const leftPinned: typeof visibleColumnsList = [];
    const unpinned: typeof visibleColumnsList = [];
    const rightPinned: typeof visibleColumnsList = [];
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
      else if (pinDirection !== "none") unpinned.push(column);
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
  }, [
    reorderedColumns,
    pinnedState,
    columnWidths,
    showActions,
    hasActionsColumn,
    isEmpty,
  ]);

  return (
    <div className="w-full grid grid-cols-8 gap-3 transition-all mb-20">
      <div
        className={cn(
          "w-full bg-[#F4F6F8] rounded-lg transition-all h-fit",
          showFilterDrawer ? "col-span-6" : "col-span-8",
          className
        )}
      >
        {(title || onSearch || onFilter || actionTop || actionBottom) && (
          <div className="flex items-center justify-between gap-6 px-4 py-3">
            {displayTitle && (
              <Typography size="md" weight="semibold" color="primary">
                {displayTitle}
              </Typography>
            )}
            {actionTop && (
              <div
                className={cn(
                  "flex items-center gap-2",
                  isEmpty && "pointer-events-none opacity-60"
                )}
              >
                {isLoading ? (
                  Array.isArray(actionTop) ? (
                    actionTop.map((action, index) => (
                      <SkeletonBar
                        className="h-8 w-24 rounded-md"
                        key={index}
                      />
                    ))
                  ) : (
                    <SkeletonBar className="h-8 w-24 rounded-md" />
                  )
                ) : Array.isArray(actionTop) ? (
                  actionTop.map((action, index) => (
                    <div key={index}>{action}</div>
                  ))
                ) : (
                  <div>{actionTop}</div>
                )}
              </div>
            )}
            <div className="flex items-center gap-2 ml-auto">
              <ColumnSelector
                columns={columns}
                visibleColumns={visibleColumns}
                onColumnVisibilityToggle={handleColumnVisibilityToggle}
                disabled={isLoading}
              />
              {/* {onSearch && (
                <SearchInput
                  placeholder={searchPlaceholder}
                  value={searchValue}
                  onChange={handleSearchChange}
                  width="w-52"
                  disabled={isLoading}
                />
              )} */}
              {onFilter && (
                <div className="relative">
                  {isLoading ? (
                    <SkeletonBar className="h-9 w-9 rounded-full bg-gray" />
                  ) : (
                    <IconButton
                      icon={Filter}
                      iconSize={20}
                      className={cn(
                        "relative flex items-center justify-center h-9 w-9 rounded-full bg-transparent transition-colors text-lg text-black hover:bg-white",
                        showFilterDrawer && "bg-white"
                      )}
                      onClick={() => setShowFilterDrawer(!showFilterDrawer)}
                      aria-label="Filter"
                    />
                  )}
                  {appliedFilters.length > 0 && (
                    <div className="absolute -top-1.5 -right-1.5 min-w-[16px] h-[16px] bg-secondary rounded-full border-2 border-white flex items-center justify-center">
                      <Typography
                        size="xxs"
                        weight="medium"
                        className="text-white text-[10px]"
                      >
                        {appliedFilters.length}
                      </Typography>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        )}
        {selectedParticipants.length > 0 && showParticipantNames && (
          <div className="px-4 py-1">
            <ParticipantFilterBadges
              backgroundColor="bg-background"
              participants={selectedParticipants.map((p) => ({
                id: p.id,
                name: p.name,
              }))}
              onRemove={handleRemoveParticipant}
            />
          </div>
        )}
        {actionBottom && (
          <div className="flex flex-wrap items-center px-4 py-3 gap-3">
            {isLoading ? (
              Array.isArray(actionBottom) ? (
                actionBottom.map((action, index) => (
                  <SkeletonBar className="h-9 w-24 rounded-md" key={index} />
                ))
              ) : (
                <SkeletonBar className="h-9 w-24 rounded-md" />
              )
            ) : Array.isArray(actionBottom) ? (
              actionBottom.map((action, index) => (
                <div key={index}>{action}</div>
              ))
            ) : (
              actionBottom
            )}
          </div>
        )}
        <div className="border border-[#F4F6F8] rounded-b-lg overflow-hidden">
          <div className="overflow-x-auto relative scrollbar-custom">
            <div className="inline-block align-middle min-w-max w-full">
              <div className="relative w-full">
                <div className="sticky top-0 z-40">
                  <TableHeader
                    columns={columnsForDisplay}
                    onSort={onSort}
                    sortColumn={sortColumn}
                    sortDirection={sortDirection}
                    showCheckbox={showCheckbox}
                    selectAll={selectAll}
                    indeterminate={
                      filteredData.length > 0 &&
                      selectedRows.size > 0 &&
                      selectedRows.size < filteredData.length
                    }
                    onSelectAll={handleSelectAll}
                    showActions={showActions && !hasActionsColumn && !isEmpty}
                    pinnedState={pinnedState}
                    onTogglePin={handleTogglePin}
                    columnSearch={columnSearch}
                    onColumnSearchChange={handleColumnSearchChange}
                    columnWidths={enableColumnResize ? columnWidths : undefined}
                    onColumnWidthChange={
                      enableColumnResize ? handleColumnWidthChange : undefined
                    }
                    isLoading={isLoading}
                  />
                </div>
                {isLoading ? (
                  <div className="w-full min-w-max bg-[#F4F6F8]">
                    <TableSkeleton
                      columns={columnsForDisplay}
                      columnWidths={columnWidths}
                      showCheckbox={showCheckbox}
                      showActions={showActions && !hasActionsColumn && !isEmpty}
                      pinnedState={pinnedState}
                      rowCount={itemsPerPage}
                      leftOffsets={leftOffsets}
                      rightOffsets={rightOffsets}
                    />
                  </div>
                ) : (
                  <TableBody
                    columns={columnsForDisplay}
                    data={paginatedData}
                    rowKey={rowKey}
                    selectedRows={selectedRows}
                    onRowSelect={handleRowSelect}
                    onRowAction={onRowAction}
                    showCheckbox={showCheckbox}
                    showActions={showActions && !hasActionsColumn && !isEmpty}
                    emptyMessage={emptyMessage}
                    pinnedState={pinnedState}
                    columnWidths={columnWidths}
                    leftOffsets={leftOffsets}
                    rightOffsets={rightOffsets}
                    selectionColumnWidth={showCheckbox ? 48 : 0}
                    expandableRows={expandableRows}
                    expandedRows={expandedRows}
                    onRowExpand={handleRowExpand}
                    expandedColumns={expandedColumns}
                    getExpandedData={getExpandedData}
                  />
                )}
              </div>
            </div>
          </div>
          {computedTotalItems > 0 && (
            <TablePagination
              itemsPerPage={itemsPerPage}
              currentPage={currentPage}
              totalItems={computedTotalItems}
              totalPages={totalPages}
              onPageChange={handlePageChange}
              onItemsPerPageChange={handleItemsPerPageChange}
              itemsPerPageOptions={itemsPerPageOptions}
            />
          )}
        </div>
      </div>
      {onFilter && (
        <div
          className={cn(
            "transition-all",
            showFilterDrawer ? "col-span-2 w-full" : "hidden"
          )}
        >
          <FilterDropDown
            onClose={() => setShowFilterDrawer(false)}
            onClearAll={onFilterClear}
            appliedFilters={appliedFilters}
            onRemoveFilter={onRemoveFilter}
          >
            {React.isValidElement(filterComponent)
              ? React.cloneElement(
                  filterComponent as React.ReactElement<{ isOpen?: boolean }>,
                  {
                    isOpen: showFilterDrawer,
                  }
                )
              : filterComponent}
          </FilterDropDown>
        </div>
      )}
    </div>
  );
}

export interface TagProps {
  label: string;
  count?: number;
  dotColor?: string;
  className?: string;
}

export function TableTag({
  label,
  count,
  dotColor = "#10B981",
  className,
}: TagProps) {
  return (
    <div className={cn("flex items-center gap-2", className)}>
      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white border border-darkGray">
        <span
          className="h-2 w-2 rounded-full"
          style={{ backgroundColor: dotColor }}
        />
        <Typography size="xs" color="primary" weight="normal">
          {label}
        </Typography>
      </span>
      {count !== undefined && count > 0 && (
        <Typography size="xs" color="gray" weight="normal">
          +{count}
        </Typography>
      )}
    </div>
  );
}
