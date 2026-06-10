import * as React from "react";

import { Checkbox } from "@/components/ui/checkbox";
import { cn } from "@/lib/utils";
import { Check, Minus } from "lucide-react";

type CheckboxBaseProps = React.ComponentProps<typeof Checkbox>;

export interface IconCheckboxProps extends CheckboxBaseProps {
  isIndeterminate?: boolean;
  wrapperClassName?: string;
}

export const IconCheckbox = React.forwardRef<
  React.ComponentRef<typeof Checkbox>,
  IconCheckboxProps
>(
  (
    {
      className,
      wrapperClassName,
      isIndeterminate = false,
      checked = false,
      ["aria-checked"]: ariaCheckedProp,
      ...rest
    },
    ref
  ) => {
    const ariaChecked =
      ariaCheckedProp ??
      (isIndeterminate || checked === "indeterminate"
        ? "mixed"
        : Boolean(checked));

    const shouldHighlight = Boolean(checked) || isIndeterminate;
    const showCheckIcon = Boolean(checked) && !isIndeterminate;

    return (
      <label
        className={cn(
          "relative inline-flex h-5 w-5 cursor-pointer items-center justify-center",
          wrapperClassName
        )}
      >
        <Checkbox
          ref={ref}
          checked={checked}
          aria-checked={ariaChecked}
          className={cn(
            "cursor-pointer appearance-none relative z-0 h-4 w-4 rounded border-2 focus:ring-0 focus:ring-offset-0",
            shouldHighlight
              ? "bg-dims-primary border-none"
              : "bg-transparent border-gray",
            className
          )}
          {...rest}
        />
        {showCheckIcon && (
          <Check
            className="pointer-events-none absolute z-10 h-4 w-4 text-white"
            strokeWidth={2.5}
          />
        )}
        {isIndeterminate && (
          <Minus
            className="pointer-events-none absolute z-10 h-3 w-3 text-white"
            strokeWidth={3}
          />
        )}
      </label>
    );
  }
);

IconCheckbox.displayName = "IconCheckbox";
