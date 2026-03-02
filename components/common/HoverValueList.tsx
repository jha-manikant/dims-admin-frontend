"use client";

import { useState, ReactNode, useRef, useEffect } from "react";
import { createPortal } from "react-dom";
import { Typography } from "@/components/ui/typography";
import { cn } from "@/lib/utils";

interface HoverValueListProps {
  trigger: ReactNode;
  values: string[];
  align?: "left" | "right";
  className?: string;
}

export const HoverValueList = ({
  trigger,
  values,
  align = "left",
  className,
}: HoverValueListProps) => {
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

        if (left + estimatedWidth > viewportWidth - 10) {
          left = viewportWidth - estimatedWidth - 10;
        }

        if (left < 10) {
          left = 10;
        }

        const estimatedHeight = Math.min(values.length * 40 + 16, 300);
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
  }, [isOpen, align, values.length]);

  if (!values || values.length === 0) {
    return <>{trigger}</>;
  }

  return (
    <>
      <div
        ref={triggerRef}
        className={cn("relative inline-block", className)}
        onMouseEnter={() => setIsOpen(true)}
        onMouseLeave={() => setIsOpen(false)}
      >
        {trigger}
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
                "w-auto min-w-[200px] max-w-[224px] bg-white rounded-lg shadow-lg border border-darkGray py-2 max-h-[300px] overflow-y-auto scrollbar-custom"
              )}
            >
              {values.map((value, index) => (
                <div
                  key={index}
                  className="px-4 py-2 hover:bg-secondary/10 transition-colors break-words"
                >
                  <Typography
                    size="md"
                    weight="normal"
                    color="primary"
                    className="whitespace-normal"
                  >
                    {value}
                  </Typography>
                </div>
              ))}
            </div>
          </div>,
          document.body
        )}
    </>
  );
};
