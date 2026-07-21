import { Checkbox } from "@/components/ui/checkbox";
import { cn } from "@/lib/utils";

export interface HeaderCheckboxProps {
  selectAll: boolean;
  indeterminate: boolean;
  onSelectAll?: (checked: boolean) => void;
  disabled?: boolean;
}

export function HeaderCheckbox({
  selectAll,
  indeterminate,
  onSelectAll,
  disabled,
}: HeaderCheckboxProps) {
  const isChecked = selectAll;
  const showIndeterminate = indeterminate && !selectAll;
  return (
    <label
      className={cn(
        "relative inline-flex items-center justify-center h-5 w-5",
        disabled ? "cursor-not-allowed opacity-60" : "cursor-pointer"
      )}
    >
      <Checkbox
        checked={showIndeterminate ? "indeterminate" : isChecked}
        onCheckedChange={(checked) =>
          !disabled && onSelectAll?.(checked === true)
        }
        disabled={disabled}
        className={cn(
          // bg-white matches the row checkboxes, which would otherwise differ
          // against the header's tinted background.
          "h-3.5 w-3.5 bg-white",
          !disabled && "cursor-pointer"
        )}
      />
    </label>
  );
}
