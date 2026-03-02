import * as React from "react";
import { useSelectedParticipantsSafe } from "@/contexts/SelectedParticipantsContext";
import { getParticipantName } from "../dataTableUtils";

export interface SelectedParticipant<T> {
  id: string | number;
  name: string;
  row: T;
  index: number;
}

export interface UseRowSelectionReturn<T> {
  selectedRows: Set<string | number>;
  selectAll: boolean;
  getRowId: (row: T, index: number) => string | number;
  handleRowSelect: (row: T, index: number, checked: boolean) => void;
  handleSelectAll: (checked: boolean) => void;
  selectedParticipants: SelectedParticipant<T>[];
  handleRemoveParticipant: (participantId: string | number) => void;
  displayTitle: string | undefined;
}

export function useRowSelection<T extends Record<string, unknown>>(
  filteredData: T[],
  rowKey: ((row: T) => string | number) | undefined,
  onRowSelect: ((rows: T[]) => void) | undefined,
  title: string | undefined,
  selectedItemName: string
): UseRowSelectionReturn<T> {
  const [selectedRows, setSelectedRows] = React.useState<Set<string | number>>(new Set());
  const [selectAll, setSelectAll] = React.useState(false);

  const contextValue = useSelectedParticipantsSafe();
  const setContextParticipants = contextValue?.setParticipants;
  const removeContextParticipant = contextValue?.removeParticipant;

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
        const allIds = new Set(filteredData.map((row, index) => getRowId(row, index)));
        setSelectedRows(allIds);
        onRowSelect?.(filteredData);
      } else {
        setSelectedRows(new Set());
        onRowSelect?.([]);
      }
    },
    [filteredData, getRowId, onRowSelect]
  );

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
      setSelectAll(newSelected.size === filteredData.length && filteredData.length > 0);

      if (onRowSelect) {
        const selectedData = filteredData.filter((_, idx) =>
          newSelected.has(getRowId(filteredData[idx], idx))
        );
        onRowSelect(selectedData);
      }
    },
    [selectedRows, filteredData, getRowId, onRowSelect]
  );

  const selectedParticipants = React.useMemo<SelectedParticipant<T>[]>(
    () =>
      filteredData
        .map((row, idx) => ({
          id: getRowId(row, idx),
          name: getParticipantName(row),
          row,
          index: idx,
        }))
        .filter((item) => selectedRows.has(item.id)),
    [filteredData, selectedRows, getRowId]
  );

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
          return { clientId, id: p.id, name: p.name, row: p.row, index: p.index };
        })
      );
    }
  }, [selectedParticipants, setContextParticipants]);

  const handleRemoveParticipant = React.useCallback(
    (participantId: string | number) => {
      const participant = selectedParticipants.find((p) => p.id === participantId);
      if (participant) {
        handleRowSelect(participant.row, participant.index, false);
        if (removeContextParticipant) {
          removeContextParticipant(participantId);
        }
      }
    },
    [selectedParticipants, handleRowSelect, removeContextParticipant]
  );

  const displayTitle = React.useMemo(() => {
    const count = selectedRows.size;
    if (count > 0 && title) {
      const itemName =
        count === 1
          ? selectedItemName
          : selectedItemName.endsWith("s")
          ? selectedItemName
          : `${selectedItemName}s`;
      return `${count} ${itemName} selected`;
    }
    return title;
  }, [selectedRows.size, title, selectedItemName]);

  return {
    selectedRows,
    selectAll,
    getRowId,
    handleRowSelect,
    handleSelectAll,
    selectedParticipants,
    handleRemoveParticipant,
    displayTitle,
  };
}
