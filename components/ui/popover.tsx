"use client";

import * as React from "react";
import { createPortal } from "react-dom";
import { cn } from "@/lib/utils";

interface PopoverProps {
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  children: React.ReactNode;
  trigger: React.ReactNode;
  align?: "left" | "right" | "center";
  side?: "top" | "bottom";
  className?: string;
  contentClassName?: string;
  triggerRef?: React.RefObject<HTMLElement | null>;
}

export const Popover = React.forwardRef<HTMLDivElement, PopoverProps>(
  (
    {
      open: controlledOpen,
      onOpenChange,
      children,
      trigger,
      align = "left",
      side = "bottom",
      className,
      contentClassName,
      triggerRef: externalTriggerRef,
    },
    ref
  ) => {
    const [internalOpen, setInternalOpen] = React.useState(false);
    const [position, setPosition] = React.useState<{
      top: number;
      left: number;
    } | null>(null);
    const popoverRef = React.useRef<HTMLDivElement>(null);
    const internalTriggerRef = React.useRef<HTMLDivElement>(null);
    const triggerRef = externalTriggerRef || internalTriggerRef;

    const isControlled = controlledOpen !== undefined;
    const open = isControlled ? controlledOpen : internalOpen;

    const setOpen = React.useCallback(
      (newOpen: boolean) => {
        if (!isControlled) {
          setInternalOpen(newOpen);
        }
        onOpenChange?.(newOpen);
        if (!newOpen) {
          setPosition(null);
        }
      },
      [isControlled, onOpenChange]
    );

    // Calculate and adjust position
    React.useLayoutEffect(() => {
      const triggerElement =
        triggerRef && "current" in triggerRef ? triggerRef.current : null;
      if (!open || !triggerElement) {
        return;
      }

      const calculatePosition = () => {
        const rect = triggerElement.getBoundingClientRect();
        const popoverElement = popoverRef.current;

        // Initial position calculation
        let top = 0;
        let left = 0;
        let popoverHeight = 300; // Default estimate
        let popoverWidth = 300; // Default estimate

        if (popoverElement) {
          const popoverRect = popoverElement.getBoundingClientRect();
          popoverHeight = popoverRect.height || 300;
          popoverWidth = popoverRect.width || 300;
        }

        // Calculate available space
        const viewportHeight = window.innerHeight;
        const viewportWidth = window.innerWidth;
        const spaceBelow = viewportHeight - rect.bottom;
        const spaceAbove = rect.top;
        const spaceRight = viewportWidth - rect.left;
        const spaceLeft = rect.left;

        // Determine best side (prefer bottom, but use top if not enough space)
        let actualSide = side;
        if (
          side === "bottom" &&
          spaceBelow < popoverHeight &&
          spaceAbove > spaceBelow
        ) {
          actualSide = "top";
        } else if (
          side === "top" &&
          spaceAbove < popoverHeight &&
          spaceBelow > spaceAbove
        ) {
          actualSide = "bottom";
        }

        // Determine best alignment
        let actualAlign = align;
        if (
          align === "left" &&
          spaceRight < popoverWidth &&
          spaceLeft > spaceRight
        ) {
          actualAlign = "right";
        } else if (
          align === "right" &&
          spaceLeft < popoverWidth &&
          spaceRight > spaceLeft
        ) {
          actualAlign = "left";
        }

        // Calculate position based on determined side and alignment
        if (actualSide === "bottom") {
          top = rect.bottom + 4;
        } else {
          top = rect.top - popoverHeight - 4;
        }

        if (actualAlign === "left") {
          left = rect.left;
        } else if (actualAlign === "right") {
          left = rect.right - popoverWidth;
        } else {
          left = rect.left + rect.width / 2 - popoverWidth / 2;
        }

        // Ensure popover stays within viewport bounds
        if (left < 0) {
          left = 8;
        } else if (left + popoverWidth > viewportWidth) {
          left = viewportWidth - popoverWidth - 8;
        }

        if (top < 0) {
          top = 8;
        } else if (top + popoverHeight > viewportHeight) {
          top = viewportHeight - popoverHeight - 8;
        }

        setPosition({ top, left });
      };

      // Calculate initial position immediately
      calculatePosition();

      // Recalculate after a frame to get accurate popover dimensions
      if (popoverRef.current) {
        requestAnimationFrame(() => {
          calculatePosition();
        });
      }
    }, [open, align, side, triggerRef]);

    React.useEffect(() => {
      const handleClickOutside = (event: MouseEvent) => {
        const target = event.target as Node;

        const isInsideSelect = (element: Node | null): boolean => {
          if (!element || !(element instanceof Element)) return false;

          const selectContent = element.closest("[data-radix-select-content]");
          if (selectContent) return true;

          return false;
        };

        const isInsideDatePicker = (element: Node | null): boolean => {
          if (!element || !(element instanceof Element)) return false;

          const calendar = element.closest("[data-date-picker-calendar]");
          if (calendar) return true;

          const popoverContent = element.closest("[data-date-picker-popover]");
          if (popoverContent) return true;

          return false;
        };

        const triggerElement =
          triggerRef && "current" in triggerRef ? triggerRef.current : null;
        if (
          popoverRef.current &&
          triggerElement &&
          !popoverRef.current.contains(target) &&
          !triggerElement.contains(target) &&
          !isInsideSelect(target) &&
          !isInsideDatePicker(target)
        ) {
          setOpen(false);
        }
      };

      const handleScroll = (event: Event) => {
        if (open && popoverRef.current) {
          const target = event.target as Node;

          const isInsideSelect = (element: Node | null): boolean => {
            if (!element || !(element instanceof Element)) return false;

            const selectContent = element.closest(
              "[data-radix-select-content]"
            );
            if (selectContent) return true;

            return false;
          };

          const isInsideDatePicker = (element: Node | null): boolean => {
            if (!element || !(element instanceof Element)) return false;

            const calendar = element.closest("[data-date-picker-calendar]");
            if (calendar) return true;

            const popoverContent = element.closest(
              "[data-date-picker-popover]"
            );
            if (popoverContent) return true;

            return false;
          };

          if (isInsideSelect(target) || isInsideDatePicker(target)) {
            return;
          }

          if (!popoverRef.current.contains(target)) {
            setOpen(false);
          }
        }
      };

      if (open) {
        document.addEventListener("mousedown", handleClickOutside);
        window.addEventListener("scroll", handleScroll, true);
        document.addEventListener("scroll", handleScroll, true);
        document.body.addEventListener("scroll", handleScroll, true);

        return () => {
          document.removeEventListener("mousedown", handleClickOutside);
          window.removeEventListener("scroll", handleScroll, true);
          document.removeEventListener("scroll", handleScroll, true);
          document.body.removeEventListener("scroll", handleScroll, true);
        };
      }
    }, [open, setOpen, triggerRef]);

    const alignStyles: React.CSSProperties = position
      ? {
          left: position.left,
          top: position.top,
        }
      : {};

    return (
      <div ref={ref} className={cn("relative", className)}>
        <div
          ref={externalTriggerRef ? undefined : internalTriggerRef}
          onClick={() => setOpen(!open)}
          className={externalTriggerRef ? "hidden" : "w-full"}
        >
          {trigger}
        </div>
        {open &&
          createPortal(
            <div
              ref={popoverRef}
              style={{
                position: "fixed",
                ...alignStyles,
                visibility: position ? "visible" : "hidden",
              }}
              className={cn(
                "z-50",
                "data-[state=open]:animate-in data-[state=closed]:animate-out",
                "data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0",
                "data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95",
                contentClassName
              )}
            >
              {children}
            </div>,
            document.body
          )}
      </div>
    );
  }
);

Popover.displayName = "Popover";
