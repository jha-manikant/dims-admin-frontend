import * as React from "react";

export interface UseExpandedRowsReturn {
  expandedRows: Set<string | number>;
  handleRowExpand: (rowId: string | number, isExpanded: boolean) => void;
}

export function useExpandedRows(
  expandedRowsProp: Set<string | number> | undefined,
  onRowExpand: ((rowId: string | number, isExpanded: boolean) => void) | undefined
): UseExpandedRowsReturn {
  const [internalExpandedRows, setInternalExpandedRows] = React.useState<
    Set<string | number>
  >(new Set());

  const expandedRows = expandedRowsProp ?? internalExpandedRows;

  const handleRowExpand = React.useCallback(
    (rowId: string | number, isExpanded: boolean) => {
      if (onRowExpand) {
        onRowExpand(rowId, isExpanded);
      } else {
        setInternalExpandedRows((prev) => {
          const next = new Set(prev);
          if (isExpanded) {
            next.add(rowId);
          } else {
            next.delete(rowId);
          }
          return next;
        });
      }
    },
    [onRowExpand]
  );

  return { expandedRows, handleRowExpand };
}
