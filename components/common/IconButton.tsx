"use client";

import { cn } from "@/lib/utils";
import React from "react";

interface IconButtonProps {
  icon: React.ElementType | React.ReactElement<Record<string, unknown>>;
  iconSize?: number;
  className?: string;
  iconClassName?: string;
  onClick?: () => void;
  disabled?: boolean;
  "aria-label"?: string;
}

const IconButton = React.forwardRef<HTMLDivElement, IconButtonProps>(
  (
    {
      icon,
      iconSize = 24,
      className,
      iconClassName,
      onClick,
      disabled = false,
      "aria-label": ariaLabel,
    },
    ref
  ) => {
    const renderedIcon = React.isValidElement<Record<string, unknown>>(icon)
      ? React.cloneElement(icon, {
          className: cn(
            typeof icon.props.className === "string"
              ? icon.props.className
              : "",
            iconClassName || (disabled ? "text-gray" : "text-dims-text-dark")
          ),
        })
      : React.createElement(icon, {
          className: cn(
            iconClassName || (disabled ? "text-gray" : "text-dims-text-dark")
          ),
          strokeWidth: disabled ? 1.5 : 1.5,
          size: iconSize,
        });

    return (
      <div
        ref={ref}
        className={cn(
          "bg-transparent cursor-pointer flex items-center justify-center p-2 hover:bg-white rounded-full hover:text-dims-primary [&:hover_svg]:text-dims-primary",
          className,
          disabled && "opacity-50 cursor-not-allowed"
        )}
        role="button"
        tabIndex={0}
        onClick={onClick}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            onClick?.();
          }
        }}
        aria-label={ariaLabel}
      >
        {renderedIcon}
      </div>
    );
  }
);

IconButton.displayName = "IconButton";

export default IconButton;
