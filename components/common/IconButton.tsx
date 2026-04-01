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

type IconButtonColor = "default" | "red" | "yellow" | "blue" | "teal";
type IconButtonStyle = "outlined" | "ghost" | "solid";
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

const colorTokens: Record<
  IconButtonColor,
  {
    outlined: { base: string; icon: string };
    ghost: { base: string; icon: string };
    solid: { base: string; icon: string };
  }
> = {
  default: {
    outlined: {
      base: "bg-gray-100 border border-gray-300 hover:bg-gray-200",
      icon: "text-gray-600",
    },
    ghost: {
      base: "bg-transparent border border-transparent hover:bg-gray-100",
      icon: "text-gray-600",
    },
    solid: {
      base: "bg-gray-600 border border-gray-700 hover:bg-gray-700",
      icon: "text-white",
    },
  },
  red: {
    outlined: {
      base: "bg-red-50 border border-red-200 hover:bg-red-100",
      icon: "text-red-600",
    },
    ghost: {
      base: "bg-transparent border border-transparent hover:bg-red-50",
      icon: "text-red-600",
    },
    solid: {
      base: "bg-red-600 border border-red-700 hover:bg-red-700",
      icon: "text-white",
    },
  },
  yellow: {
    outlined: {
      base: "bg-amber-50 border border-amber-200 hover:bg-amber-100",
      icon: "text-amber-600",
    },
    ghost: {
      base: "bg-transparent border border-transparent hover:bg-amber-50",
      icon: "text-amber-600",
    },
    solid: {
      base: "bg-amber-500 border border-amber-600 hover:bg-amber-600",
      icon: "text-white",
    },
  },
  blue: {
    outlined: {
      base: "bg-blue-50 border border-blue-200 hover:bg-blue-100",
      icon: "text-blue-600",
    },
    ghost: {
      base: "bg-transparent border border-transparent hover:bg-blue-50",
      icon: "text-blue-600",
    },
    solid: {
      base: "bg-blue-600 border border-blue-700 hover:bg-blue-700",
      icon: "text-white",
    },
  },
  teal: {
    outlined: {
      base: "bg-dims-primary-tint border border-dims-primary/30 hover:bg-dims-primary/15",
      icon: "text-dims-primary",
    },
    ghost: {
      base: "bg-transparent border border-transparent hover:bg-dims-primary-tint",
      icon: "text-dims-primary",
    },
    solid: {
      base: "bg-dims-primary border border-dims-primary hover:bg-dims-primary/90",
      icon: "text-white",
    },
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
      variant = "outlined",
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

    const iconColorClass =
      iconClassName || (disabled ? "text-gray-400" : styles.icon);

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
          styles.base,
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
