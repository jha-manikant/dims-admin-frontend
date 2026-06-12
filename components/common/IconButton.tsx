"use client";

import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";
import React from "react";

// ─── Color & style types ─────────────────────────────────────────────────────

type IconButtonColor =
  | "default"
  | "black"
  | "red"
  | "yellow"
  | "blue"
  | "teal"
  | "gray";
type IconButtonStyle = "ghost" | "outlined" | "solid";
type IconButtonSize = "sm" | "md" | "lg";

// ─── Size mapping ────────────────────────────────────────────────────────────

const sizeStyles: Record<
  IconButtonSize,
  { container: string; iconSize: number }
> = {
  sm: { container: "p-1.5", iconSize: 16 },
  md: { container: "p-2", iconSize: 20 },
  lg: { container: "p-2.5", iconSize: 24 },
};

// ─── Color tokens ────────────────────────────────────────────────────────────
//
// The icon inherits its color from the container's text color (lucide icons
// stroke with `currentColor`), so a single `text-*`/`hover:text-*` pair drives
// both base and hover states.
//
// • ghost    → icon only, no circle. Default is black turning teal on hover;
//              other colors deepen/lighten to a sibling shade on hover.
// • outlined → same icon coloring, plus a circular border outline.
// • solid    → filled background with a white icon.

const colorTokens: Record<
  IconButtonColor,
  { ghost: string; outlined: string; solid: string }
> = {
  default: {
    ghost: "text-gray-900 hover:text-dims-primary",
    outlined:
      "text-gray-900 hover:text-dims-primary border border-gray-300 bg-white hover:bg-gray-50",
    solid: "bg-gray-900 text-white hover:bg-gray-900/90",
  },
  black: {
    ghost: "text-gray-900 hover:text-dims-primary",
    outlined:
      "text-gray-900 hover:text-dims-primary border border-gray-300 bg-white hover:bg-gray-50",
    solid: "bg-gray-900 text-white hover:bg-gray-900/90",
  },
  teal: {
    ghost: "text-dims-primary hover:text-dims-primary/70",
    outlined:
      "text-dims-primary hover:text-dims-primary/80 border border-dims-primary/30 bg-dims-primary-tint hover:bg-dims-primary/15",
    solid: "bg-dims-primary text-white hover:bg-dims-primary/90",
  },
  red: {
    ghost: "text-red-600 hover:text-red-700",
    outlined:
      "text-red-600 hover:text-red-700 border border-red-200 bg-red-50 hover:bg-red-100",
    solid: "bg-red-600 text-white hover:bg-red-700",
  },
  yellow: {
    ghost: "text-amber-500 hover:text-amber-600",
    outlined:
      "text-amber-500 hover:text-amber-600 border border-amber-200 bg-amber-50 hover:bg-amber-100",
    solid: "bg-amber-500 text-white hover:bg-amber-600",
  },
  blue: {
    ghost: "text-blue-600 hover:text-blue-700",
    outlined:
      "text-blue-600 hover:text-blue-700 border border-blue-200 bg-blue-50 hover:bg-blue-100",
    solid: "bg-blue-600 text-white hover:bg-blue-700",
  },
  gray: {
    ghost: "text-gray-500 hover:text-gray-700",
    outlined:
      "text-gray-500 hover:text-gray-700 border border-gray-300 bg-gray-50 hover:bg-gray-100",
    solid: "bg-gray-500 text-white hover:bg-gray-600",
  },
};

// ─── Props ───────────────────────────────────────────────────────────────────

interface IconButtonProps {
  icon: React.ElementType | React.ReactElement<Record<string, unknown>>;
  iconSize?: number;
  size?: IconButtonSize;
  color?: IconButtonColor;
  variant?: IconButtonStyle;
  className?: string;
  iconClassName?: string;
  onClick?: () => void;
  disabled?: boolean;
  tooltip?: string;
  "aria-label"?: string;
}

// ─── Component ───────────────────────────────────────────────────────────────

const IconButton = React.forwardRef<HTMLDivElement, IconButtonProps>(
  (
    {
      icon,
      iconSize,
      size = "md",
      color = "default",
      variant = "ghost",
      className,
      iconClassName,
      onClick,
      disabled = false,
      tooltip,
      "aria-label": ariaLabel,
    },
    ref
  ) => {
    const sizeConfig = sizeStyles[size];
    const styles = colorTokens[color][variant];
    const resolvedIconSize = iconSize ?? sizeConfig.iconSize;

    // The icon inherits color from the container; only override when disabled
    // or when the caller passes an explicit icon class.
    const iconColorClass = disabled ? "text-gray-400" : iconClassName;

    const renderedIcon = React.isValidElement<Record<string, unknown>>(icon)
      ? React.cloneElement(icon, {
          className: cn(
            typeof icon.props.className === "string"
              ? icon.props.className
              : "",
            iconColorClass
          ),
          size: resolvedIconSize,
          width: resolvedIconSize,
          height: resolvedIconSize,
        } as Record<string, unknown>)
      : React.createElement(icon, {
          className: cn(iconColorClass),
          strokeWidth: 2,
          size: resolvedIconSize,
          width: resolvedIconSize,
          height: resolvedIconSize,
        });

    const button = (
      <div
        ref={ref}
        className={cn(
          "cursor-pointer flex items-center justify-center rounded-full transition-colors",
          sizeConfig.container,
          disabled ? "text-gray-400" : styles,
          className,
          disabled && "opacity-50 cursor-not-allowed pointer-events-none"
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
        aria-label={ariaLabel || tooltip}
      >
        {renderedIcon}
      </div>
    );

    if (tooltip) {
      return (
        <TooltipProvider>
          <Tooltip>
            <TooltipTrigger asChild>{button}</TooltipTrigger>
            <TooltipContent>{tooltip}</TooltipContent>
          </Tooltip>
        </TooltipProvider>
      );
    }

    return button;
  }
);

IconButton.displayName = "IconButton";

export default IconButton;
