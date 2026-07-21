"use client";

import { cn } from "@/lib/utils";
import React, { useMemo, useRef } from "react";
import { DataTableToolbar } from "./DataTableToolbar";
import FilterDropDown, { AppliedFilter } from "./FilterDropDown";
import { useColumnLayout } from "./hooks/useColumnLayout";
import { useColumnResize } from "./hooks/useColumnResize";
import { useColumnSearch } from "./hooks/useColumnSearch";
import { useColumnVisibility } from "./hooks/useColumnVisibility";
import { useExpandedRows } from "./hooks/useExpandedRows";
import { usePagination } from "./hooks/usePagination";
import { usePinnedColumns } from "./hooks/usePinnedColumns";
import { useRowSelection } from "./hooks/useRowSelection";
import { TableBody } from "./TableBody";
import { TableHeader } from "./TableHeader";
import { TablePagination } from "./TablePagination";
import { TableSkeleton } from "./TableSkeleton";
import { Column, SortDirection } from "./types";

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
  /**
   * Classes for the outer grid wrapper. Use to override its default bottom
   * margin when the table is followed closely by other content.
   */
  containerClassName?: string;
  rowKey?: (row: T) => string | number;
  showCheckbox?: boolean;
  showActions?: boolean;
  emptyMessage?: string;
  itemsPerPageOptions?: number[];
  title?: string;
  /**
   * Overrides the localStorage key for column-visibility. Pass a unique value for
   * title-less tables so they don't share the app-wide `customTable_default` bucket.
   */
  storageKey?: string;
  /**
   * When false, every column is always shown and column-visibility isn't persisted
   * (no "Columns" selector, no localStorage). Use for tables that must not hide columns.
   */
  enableColumnVisibility?: boolean;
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
  containerClassName,
  rowKey,
  showCheckbox = true,
  showActions = true,
  emptyMessage = "No data available",
  itemsPerPageOptions,
  title,
  storageKey,
  enableColumnVisibility = true,
  selectedItemName = "item",
  onFilter,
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
  // Derived flags
  const hasActionsColumn = useMemo(
    () => columns.some((c) => c.key === "actions"),
    [columns]
  );
  const isEmpty = !isLoading && data.length === 0;

  // Local UI state
  const [showFilterDrawer, setShowFilterDrawer] = React.useState(false);

  // Column resize
  const { columnWidths, handleColumnWidthChange } = useColumnResize(columns);

  // Expanded rows
  const { expandedRows, handleRowExpand } = useExpandedRows(
    expandedRowsProp,
    onRowExpand
  );

  // Pinned columns
  const { pinnedState, pinnedOrder, handleTogglePin } =
    usePinnedColumns(columns);

  // Column visibility
  const { visibleColumns, visibleColumnsList, handleColumnVisibilityToggle } =
    useColumnVisibility(columns, title, storageKey, enableColumnVisibility);

  // Column search
  // resetPage is wired via a stable ref to break the circular dep with usePagination.
  // The wrapper MUST be referentially stable (useCallback) — useColumnSearch lists it
  // in an effect's deps, so a new arrow each render would fire that effect (and reset
  // the page to 1) on every render, making it impossible to stay on any page but 1.
  const resetPageRef = useRef<() => void>(() => {});
  const stableResetPage = React.useCallback(() => resetPageRef.current(), []);
  const { columnSearch, handleColumnSearchChange } = useColumnSearch(
    columns,
    onColumnSearch,
    onPageChange,
    stableResetPage
  );

  // Filtered data
  const filteredData = useMemo(() => {
    if (!clientPagination) return data;
    const activeSearches = Object.entries(columnSearch).filter(([, v]) =>
      v.trim()
    );
    if (activeSearches.length === 0) return data;

    return data.filter((row) =>
      activeSearches.every(([columnKey, searchValue]) => {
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
      })
    );
  }, [data, columnSearch, columns, clientPagination]);

  // Pagination
  const {
    currentPage,
    itemsPerPage,
    totalPages,
    computedTotalItems,
    paginatedData,
    handlePageChange,
    handleItemsPerPageChange,
    resetPage,
  } = usePagination(
    filteredData,
    currentPageProp,
    itemsPerPageProp,
    onPageChange,
    onItemsPerPageChange,
    totalItems,
    clientPagination,
    isLoading
  );

  // Wire resetPage into the ref so useColumnSearch can call it without a circular dep
  React.useLayoutEffect(() => {
    resetPageRef.current = resetPage;
  }, [resetPage]);

  // Row selection
  const {
    selectedRows,
    selectAll,
    handleRowSelect,
    handleSelectAll,
    selectedParticipants,
    handleRemoveParticipant,
    displayTitle,
  } = useRowSelection(
    filteredData,
    rowKey,
    onRowSelect,
    title,
    selectedItemName
  );

  // Column layout
  const { columnsForDisplay, leftOffsets, rightOffsets } = useColumnLayout(
    visibleColumnsList,
    pinnedState,
    pinnedOrder,
    columnWidths,
    showCheckbox,
    showActions,
    hasActionsColumn,
    isEmpty
  );

  // Render
  return (
    <div
      className={cn(
        "w-full grid grid-cols-8 gap-3 transition-all mb-20",
        containerClassName
      )}
    >
      <div
        className={cn(
          "w-full bg-[#F4F6F8] rounded-lg transition-all h-fit",
          showFilterDrawer ? "col-span-6" : "col-span-8",
          className
        )}
      >
        <DataTableToolbar
          displayTitle={displayTitle}
          actionTop={actionTop}
          actionBottom={actionBottom}
          isLoading={isLoading}
          isEmpty={isEmpty}
          columns={columns}
          visibleColumns={visibleColumns}
          onColumnVisibilityToggle={handleColumnVisibilityToggle}
          onFilter={onFilter}
          showFilterDrawer={showFilterDrawer}
          onToggleFilterDrawer={() => setShowFilterDrawer((v) => !v)}
          appliedFilters={appliedFilters}
          selectedParticipants={selectedParticipants}
          showParticipantNames={showParticipantNames}
          onRemoveParticipant={handleRemoveParticipant}
        />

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
                      rowCount={10}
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
                  { isOpen: showFilterDrawer }
                )
              : filterComponent}
          </FilterDropDown>
        </div>
      )}
    </div>
  );
}

export { TableTag } from "./TableTag";
export type { TableTagProps as TagProps } from "./TableTag";
