import IconButton from "@/components/common/IconButton";
import { Button } from "@/components/ui/button";
import { Typography } from "@/components/ui/typography";
import { X } from "lucide-react";
import React from "react";
import { Badge } from "../../ui/badge";

export interface AppliedFilter {
  key: string;
  label: string;
  value: string;
}

export interface FilterDropDownProps {
  onClose: () => void;
  children?: React.ReactNode;
  onClearAll?: () => void;
  emptyMessage?: string;
  appliedFilters?: AppliedFilter[];
  onRemoveFilter?: (key: string) => void;
}

const FilterDropDown = ({
  onClose,
  children,
  onClearAll,
  emptyMessage = "No filters available.",
  appliedFilters = [],
  onRemoveFilter,
}: FilterDropDownProps) => {
  const handleClearAll = () => {
    onClearAll?.();
  };

  const hasAppliedFilters = appliedFilters.length > 0;

  return (
    <div className="col-span-2 w-full bg-[#F4F6F8] rounded-lg transition-all px-4 py-3 flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-1">
          <Typography size="md" weight="normal" color="default">
            Filters
          </Typography>
          <Button variant="default" className="flex-1" onClick={handleClearAll}>
            <Typography size="md" weight="semibold" className="text-[#138186]">
              Clear all
            </Typography>
          </Button>
        </div>
        <IconButton
          icon={X}
          iconSize={16}
          className="text-dims-text-dark"
          onClick={onClose}
        />
      </div>
      {hasAppliedFilters && (
        <div className="flex flex-wrap gap-2">
          {appliedFilters.map((filter) => (
            <Badge
              key={filter.key}
              variant="outline"
              className="flex items-center gap-2 rounded-full px-2 py-1"
            >
              <Typography size="xs" weight="normal" color="default">
                {filter.label}: {filter.value}
              </Typography>
              <X
                className="w-3 h-3 text-secondary cursor-pointer hover:text-dims-text-dark transition-colors"
                onClick={() => onRemoveFilter?.(filter.key)}
              />
            </Badge>
          ))}
        </div>
      )}
      <div className="flex flex-col gap-6">
        {children ? (
          children
        ) : (
          <Typography size="sm" color="muted">
            {emptyMessage}
          </Typography>
        )}
      </div>
    </div>
  );
};

export default FilterDropDown;
