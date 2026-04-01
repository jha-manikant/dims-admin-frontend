"use client";

import IconButton from "@/components/common/IconButton";
import { cn } from "@/lib/utils";
import { X } from "lucide-react";
import { useEffect } from "react";

interface SlideDialogProps {
  isOpen: boolean;
  onClose: () => void;
  title?: string;
  width?: string; // tailwind width class e.g. max-w-xl
  children: React.ReactNode;
  footerActions?: React.ReactNode;
}

export function SlideDialog({
  isOpen,
  onClose,
  title,
  width = "max-w-lg",
  children,
  footerActions,
}: SlideDialogProps) {
  useEffect(() => {
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    if (isOpen) document.addEventListener("keydown", handleEsc);
    return () => document.removeEventListener("keydown", handleEsc);
  }, [isOpen, onClose]);

  return (
    <>
      {/* Overlay */}
      <div
        className={cn(
          "fixed inset-0 bg-black/40 z-40 transition-opacity",
          isOpen ? "opacity-100 visible" : "opacity-0 invisible"
        )}
        onClick={onClose}
      />

      {/* Drawer */}
      <div
        className={cn(
          "fixed top-0 right-0 h-full bg-white shadow-xl z-50 transition-transform duration-300 ease-in-out w-full flex flex-col rounded-tl-3xl",
          width,
          isOpen ? "translate-x-0" : "translate-x-full"
        )}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header — 56px fixed */}
        <div className="flex-none flex items-center justify-between px-6 h-14 border-b">
          <h2 className="text-lg font-semibold">{title}</h2>
          <IconButton
            icon={X}
            iconSize={18}
            onClick={onClose}
            tooltip="Close"
          />
        </div>

        {/* Scrollable content */}
        <div className="flex-1 overflow-y-auto p-6">{children}</div>

        {/* Footer — 56px fixed, only rendered when actions are provided */}
        {footerActions && (
          <div className="flex-none flex items-center justify-end gap-3 px-6 h-14 border-t bg-white">
            {footerActions}
          </div>
        )}
      </div>
    </>
  );
}
