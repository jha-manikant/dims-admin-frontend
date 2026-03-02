import * as React from "react";

export interface UsePaginationReturn<T> {
  currentPage: number;
  itemsPerPage: number;
  totalPages: number;
  computedTotalItems: number;
  paginatedData: T[];
  handlePageChange: (page: number) => void;
  handleItemsPerPageChange: (value: number) => void;
  resetPage: () => void;
}

export function usePagination<T>(
  filteredData: T[],
  currentPageProp: number,
  itemsPerPageProp: number,
  onPageChange: ((page: number) => void) | undefined,
  onItemsPerPageChange: ((n: number) => void) | undefined,
  totalItems: number | undefined,
  clientPagination: boolean,
  isLoading: boolean
): UsePaginationReturn<T> {
  const [internalPage, setInternalPage] = React.useState(currentPageProp);
  const [internalItemsPerPage, setInternalItemsPerPage] = React.useState(itemsPerPageProp);

  const currentPage = onPageChange ? currentPageProp : internalPage;
  const itemsPerPage = onItemsPerPageChange ? itemsPerPageProp : internalItemsPerPage;

  React.useEffect(() => {
    if (!onPageChange) setInternalPage(currentPageProp);
  }, [currentPageProp, onPageChange]);

  React.useEffect(() => {
    if (!onItemsPerPageChange) setInternalItemsPerPage(itemsPerPageProp);
  }, [itemsPerPageProp, onItemsPerPageChange]);

  const computedTotalItems = clientPagination
    ? filteredData.length
    : totalItems ?? filteredData.length;

  const totalPages = Math.max(1, Math.ceil(computedTotalItems / Math.max(itemsPerPage, 1)));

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

  const resetPage = React.useCallback(() => {
    if (onPageChange) {
      onPageChange(1);
    } else {
      queueMicrotask(() => setInternalPage(1));
    }
  }, [onPageChange]);

  // Clamp page to totalPages when data shrinks
  React.useEffect(() => {
    if (!clientPagination && isLoading) return;
    if (currentPage > totalPages && totalPages > 0) {
      handlePageChange(totalPages);
    }
  }, [currentPage, totalPages, handlePageChange, clientPagination, isLoading]);

  const startIndex = (currentPage - 1) * itemsPerPage;
  const paginatedData = clientPagination
    ? filteredData.slice(startIndex, startIndex + itemsPerPage)
    : filteredData;

  return {
    currentPage,
    itemsPerPage,
    totalPages,
    computedTotalItems,
    paginatedData,
    handlePageChange,
    handleItemsPerPageChange,
    resetPage,
  };
}
