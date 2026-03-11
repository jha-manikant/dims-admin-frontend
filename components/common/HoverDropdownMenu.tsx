"use client";

import { Button } from "@/components/ui/button";
import { Typography } from "@/components/ui/typography";
import { cn } from "@/lib/utils";
import { ReactNode, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";

export interface MenuItem {
  label: string;
  action: string;
  icon?: ReactNode;
  className?: string;
}

interface HoverDropdownMenuProps {
  trigger: ReactNode;
  menuItems: MenuItem[];
  onAction: (action: string) => void;
  align?: "left" | "right";
  className?: string;
  menuClassName?: string;
  buttonClassName?: string;
}

export const HoverDropdownMenu = ({
  trigger,
  menuItems,
  onAction,
  align = "right",
  className,
  menuClassName,
  buttonClassName,
}: HoverDropdownMenuProps) => {
  const [isOpen, setIsOpen] = useState(false);
  const [position, setPosition] = useState({ top: 0, left: 0 });
  const triggerRef = useRef<HTMLDivElement>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (isOpen && triggerRef.current) {
      const updatePosition = () => {
        if (!triggerRef.current) return;

        const rect = triggerRef.current.getBoundingClientRect();

        let top = rect.bottom + 4;
        let left = rect.left;

        const estimatedWidth = 250;
        const viewportWidth = window.innerWidth;
        const viewportHeight = window.innerHeight;

        if (align === "right") {
          left = rect.right - estimatedWidth;
        } else {
          left = rect.left;
        }

        if (left + estimatedWidth > viewportWidth - 10) {
          left = viewportWidth - estimatedWidth - 10;
        }

        if (left < 10) {
          left = 10;
        }

        const estimatedHeight = Math.min(menuItems.length * 40 + 16, 300);
        if (top + estimatedHeight > viewportHeight - 10) {
          top = rect.top - estimatedHeight - 4;
        }

        setPosition({ top, left });
      };

      updatePosition();

      const timeoutId = setTimeout(() => {
        if (dropdownRef.current && triggerRef.current) {
          const rect = triggerRef.current.getBoundingClientRect();
          const dropdownRect = dropdownRef.current.getBoundingClientRect();

          let top = rect.bottom - 2;
          let left = rect.left;

          const viewportWidth = window.innerWidth;
          const viewportHeight = window.innerHeight;

          if (align === "right") {
            left = rect.right - dropdownRect.width;
          } else {
            left = rect.left;
          }

          if (left + dropdownRect.width > viewportWidth - 10) {
            left = viewportWidth - dropdownRect.width - 10;
          }

          if (left < 10) {
            left = 10;
          }

          if (top + dropdownRect.height > viewportHeight - 10) {
            top = rect.top - dropdownRect.height - 4;
          }

          setPosition({ top, left });
        }
      }, 0);

      const handleResize = () => updatePosition();
      const handleScroll = () => updatePosition();

      window.addEventListener("resize", handleResize);
      window.addEventListener("scroll", handleScroll, true);

      return () => {
        clearTimeout(timeoutId);
        window.removeEventListener("resize", handleResize);
        window.removeEventListener("scroll", handleScroll, true);
      };
    }
  }, [isOpen, align, menuItems.length]);

  return (
    <>
      <div
        ref={triggerRef}
        className={cn("relative inline-block", className)}
        onMouseEnter={() => setIsOpen(true)}
        onMouseLeave={() => setIsOpen(false)}
      >
        <div className={cn(buttonClassName)}>{trigger}</div>
      </div>
      {isOpen &&
        typeof window !== "undefined" &&
        createPortal(
          <div
            ref={dropdownRef}
            className="fixed z-[9999]"
            style={{
              top: `${position.top}px`,
              left: `${position.left}px`,
            }}
            onMouseEnter={() => setIsOpen(true)}
            onMouseLeave={() => setIsOpen(false)}
          >
            <div
              className={cn(
                "w-48 bg-white rounded-lg shadow-lg border border-darkGray",
                menuClassName
              )}
            >
              {menuItems.map((item, index) => {
                const hasTextColor = item.className?.includes("text-");
                const textColorMatches = item.className?.match(
                  /(?:^|\s)(text-\[#[A-Fa-f0-9]+\]|text-\[#[A-Fa-f0-9]+\]|text-\w+)(?:\s|$)/g
                );
                const textColorClass = textColorMatches
                  ? textColorMatches.map((m) => m.trim()).join(" ")
                  : undefined;

                return (
                  <Button
                    key={index}
                    variant="default"
                    className={cn(
                      "bg-transparent border-none text-dims-text-dark hover:bg-secondary/10 px-3 py-2 h-auto w-full justify-start hover:bg-light-green",
                      item.className
                    )}
                    onClick={() => {
                      onAction(item.action);
                      setIsOpen(false);
                    }}
                  >
                    {item.icon && (
                      <span className="flex-shrink-0">{item.icon}</span>
                    )}
                    <Typography
                      size="md"
                      weight="normal"
                      color={hasTextColor ? undefined : "primary"}
                      className={textColorClass}
                    >
                      {item.label}
                    </Typography>
                  </Button>
                );
              })}
            </div>
          </div>,
          document.body
        )}
    </>
  );
};
