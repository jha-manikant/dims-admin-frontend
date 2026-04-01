"use client";

import FormCheckbox from "@/components/common/form/FormCheckbox";
import { cn } from "@/lib/utils";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { useState } from "react";

export interface TransferListItem {
  id: string;
  label: string;
}

interface TransferListProps {
  availableItems: TransferListItem[];
  selectedItems: TransferListItem[];
  onSelectionChange: (selected: TransferListItem[]) => void;
  availableTitle?: string;
  selectedTitle?: string;
  className?: string;
}

export function TransferList({
  availableItems,
  selectedItems,
  onSelectionChange,
  availableTitle = "Available",
  selectedTitle = "Selected",
  className,
}: TransferListProps) {
  const [checkedAvailable, setCheckedAvailable] = useState<Set<string>>(
    new Set()
  );
  const [checkedSelected, setCheckedSelected] = useState<Set<string>>(
    new Set()
  );

  const selectedIds = new Set(selectedItems.map((item) => item.id));
  const filteredAvailable = availableItems.filter(
    (item) => !selectedIds.has(item.id)
  );

  const toggleCheck = (
    id: string,
    checked: Set<string>,
    setChecked: React.Dispatch<React.SetStateAction<Set<string>>>
  ) => {
    const next = new Set(checked);
    if (next.has(id)) {
      next.delete(id);
    } else {
      next.add(id);
    }
    setChecked(next);
  };

  const moveToSelected = () => {
    const itemsToMove = filteredAvailable.filter((item) =>
      checkedAvailable.has(item.id)
    );
    onSelectionChange([...selectedItems, ...itemsToMove]);
    setCheckedAvailable(new Set());
  };

  const moveToAvailable = () => {
    const idsToRemove = checkedSelected;
    onSelectionChange(
      selectedItems.filter((item) => !idsToRemove.has(item.id))
    );
    setCheckedSelected(new Set());
  };

  return (
    <div className={cn("flex items-stretch gap-6", className)}>
      {/* Available list */}
      <div className="flex-1 flex flex-col">
        <h3 className="text-sm font-semibold mb-2">{availableTitle}</h3>
        <div className="border border-gray-200 rounded-md flex-1 overflow-y-auto max-h-72">
          {filteredAvailable.length === 0 ? (
            <p className="text-sm text-gray-400 p-3">No items available</p>
          ) : (
            filteredAvailable.map((item) => (
              <div
                key={item.id}
                className={cn(
                  "flex items-center px-3 py-2 border-b border-gray-100 last:border-b-0",
                  checkedAvailable.has(item.id) && "bg-primary/5"
                )}
              >
                <FormCheckbox
                  label={item.label}
                  checked={checkedAvailable.has(item.id)}
                  onCheckedChange={() =>
                    toggleCheck(item.id, checkedAvailable, setCheckedAvailable)
                  }
                />
              </div>
            ))
          )}
        </div>
      </div>

      {/* Transfer buttons */}
      <div className="flex flex-col items-center justify-center gap-2">
        <button
          type="button"
          onClick={moveToSelected}
          disabled={checkedAvailable.size === 0}
          className={cn(
            "p-2 border border-gray-300 rounded-md hover:bg-gray-100 transition-colors",
            checkedAvailable.size === 0 && "opacity-40 cursor-not-allowed"
          )}
          aria-label="Move to selected"
        >
          <ArrowRight size={18} />
        </button>
        <button
          type="button"
          onClick={moveToAvailable}
          disabled={checkedSelected.size === 0}
          className={cn(
            "p-2 border border-gray-300 rounded-md hover:bg-gray-100 transition-colors",
            checkedSelected.size === 0 && "opacity-40 cursor-not-allowed"
          )}
          aria-label="Move to available"
        >
          <ArrowLeft size={18} />
        </button>
      </div>

      {/* Selected list */}
      <div className="flex-1 flex flex-col">
        <h3 className="text-sm font-semibold mb-2">{selectedTitle}</h3>
        <div className="border border-gray-200 rounded-md flex-1 overflow-y-auto max-h-72">
          {selectedItems.length === 0 ? (
            <p className="text-sm text-gray-400 p-3">No items selected</p>
          ) : (
            selectedItems.map((item) => (
              <div
                key={item.id}
                className={cn(
                  "flex items-center px-3 py-2 border-b border-gray-100 last:border-b-0",
                  checkedSelected.has(item.id) && "bg-primary/5"
                )}
              >
                <FormCheckbox
                  label={item.label}
                  checked={checkedSelected.has(item.id)}
                  onCheckedChange={() =>
                    toggleCheck(item.id, checkedSelected, setCheckedSelected)
                  }
                />
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
