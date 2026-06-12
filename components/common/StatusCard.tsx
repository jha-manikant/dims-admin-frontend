"use client";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { LucideIcon } from "lucide-react";

export type StatusCardStatus =
  | "red"
  | "yellow"
  | "blue"
  | "teal"
  | "black"
  | "gray";

export interface StatusCardAction {
  label: string;
  onClick?: () => void;
  /**
   * Button style. Omit to render a solid button in the card's status color;
   * set explicitly (e.g. "outline") to opt out of the status tint.
   */
  variant?: React.ComponentProps<typeof Button>["variant"];
  disabled?: boolean;
  type?: "button" | "submit";
}

interface StatusCardProps {
  /** Drives the icon badge color. Defaults to "gray". */
  status?: StatusCardStatus;
  /** Lucide icon rendered inside the tinted badge. Omit to hide the badge. */
  icon?: LucideIcon;
  title: string;
  message?: React.ReactNode;
  /**
   * Zero or more action buttons. Render only what you pass — none, one, or
   * several. Each button's label and behavior is fully caller-controlled.
   */
  actions?: StatusCardAction[];
  /** Content alignment. "center" suits full-page empty states. Default "left". */
  align?: "left" | "center";
  className?: string;
}

// Soft-tint badge background + saturated icon color, one per status.
const badgeStyles: Record<StatusCardStatus, string> = {
  red: "bg-red-100 text-red-600",
  yellow: "bg-amber-100 text-amber-600",
  blue: "bg-blue-100 text-blue-600",
  teal: "bg-dims-primary-tint text-dims-primary",
  black: "bg-gray-900/10 text-gray-900",
  gray: "bg-gray-100 text-gray-500",
};

/**
 * Reusable status card: a tinted icon badge, title, message, and any number of
 * dynamic action buttons. Mirrors the app's confirmation-dialog layout but as a
 * standalone card, so it works as a page empty-state, an inline panel, etc.
 */
export default function StatusCard({
  status = "gray",
  icon: Icon,
  title,
  message,
  actions,
  align = "left",
  className,
}: StatusCardProps) {
  const centered = align === "center";

  return (
    <div
      className={cn(
        "flex flex-col rounded-lg border shadow-sm bg-white p-6",
        centered && "items-center text-center",
        className
      )}
    >
      {Icon && (
        <span
          className={cn(
            "mb-5 flex h-12 w-12 items-center justify-center rounded-2xl",
            badgeStyles[status]
          )}
        >
          <Icon size={26} />
        </span>
      )}

      <h3 className="text-xl font-semibold text-dims-text-dark">{title}</h3>
      {message && (
        <p className="mt-0 text-base leading-relaxed text-gray-500">
          {message}
        </p>
      )}

      {actions && actions.length > 0 && (
        <div
          className={cn(
            "mt-8 flex gap-3",
            centered ? "justify-center" : "justify-end"
          )}
        >
          {actions.map((action) => (
            <Button
              key={action.label}
              type={action.type ?? "button"}
              // A button with no explicit variant tracks the card's status
              // color; an explicit variant (e.g. "outline") opts out.
              variant={action.variant}
              tone={action.variant ? undefined : status}
              disabled={action.disabled}
              onClick={action.onClick}
            >
              {action.label}
            </Button>
          ))}
        </div>
      )}
    </div>
  );
}
