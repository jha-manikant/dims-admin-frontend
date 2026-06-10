import { Checkbox } from "@/components/ui/checkbox";
import { cn } from "@/lib/utils";
import { Check, Minus } from "lucide-react";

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
          "appearance-none h-3.5 w-3.5 rounded border-2 relative z-0 focus:ring-0 focus:ring-offset-0",
          !disabled && "cursor-pointer",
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
