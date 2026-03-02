import * as React from "react";

export type SortDirection = "asc" | "desc" | null;

export type PinDirection = "left" | "right" | "none" | null;

export interface Column<T> {
  key: string;
  header: React.ReactNode;
  sortable?: boolean;
  searchable?: boolean;
  searchType?: "text" | "date";
  render?: (value: unknown, row: T) => React.ReactNode;
  className?: string;
  headerClassName?: string;
  width?: string;
  minWidth?: string;
  maxWidth?: string;
  pinned?: PinDirection;
}

export interface TableHeaderProps<T> {
  columns: Column<T>[];
  onSort?: (columnKey: string, direction: SortDirection) => void;
  sortColumn?: string;
  sortDirection?: SortDirection;
  showCheckbox?: boolean;
  selectAll?: boolean;
  indeterminate?: boolean;
  onSelectAll?: (checked: boolean) => void;
  showActions?: boolean;
  className?: string;
  pinnedState?: Record<string, PinDirection>;
  onTogglePin?: (columnKey: string) => void;
  columnSearch?: Record<string, string>;
  onColumnSearchChange?: (columnKey: string, value: string) => void;
  columnWidths?: Record<string, number>;
  onColumnWidthChange?: (columnKey: string, width: number) => void;
  /** When true, disables checkbox, sort, column search, and pin (e.g. when table data is empty) */
  disabled?: boolean;
}

export interface TableBodyProps<T> {
  columns: Column<T>[];
  data: T[];
  rowKey?: (row: T) => string | number;
  selectedRows?: Set<string | number>;
  onRowSelect?: (row: T, index: number, checked: boolean) => void;
  onRowAction?: (row: T, action: string) => void;
  showCheckbox?: boolean;
  showActions?: boolean;
  emptyMessage?: string;
  className?: string;
  pinnedState?: Record<string, PinDirection>;
  columnWidths?: Record<string, number>;
  leftOffsets?: Map<string, number>;
  rightOffsets?: Map<string, number>;
  selectionColumnWidth?: number;
  expandableRows?: boolean;
  expandedRows?: Set<string | number>;
  onRowExpand?: (rowId: string | number, isExpanded: boolean) => void;
  expandedColumns?: Column<Record<string, unknown>>[];
  getExpandedData?: (row: T) => Record<string, unknown>[];
}

export interface TablePaginationProps {
  itemsPerPage: number;
  currentPage: number;
  totalItems: number;
  totalPages: number;
  onPageChange?: (page: number) => void;
  onItemsPerPageChange?: (itemsPerPage: number) => void;
  itemsPerPageOptions?: number[];
}
