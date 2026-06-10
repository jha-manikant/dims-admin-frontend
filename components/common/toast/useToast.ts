"use client";

import { useContext } from "react";
import { ToastContext } from "./ToastProvider";
import { getErrorMessage, getErrorReference } from "@/lib/api/errorMessages";

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) {
    throw new Error("useToast must be used within a ToastProvider");
  }

  /** Convenience for surfacing a caught error (maps code → message + requestId). */
  const toastError = (error: unknown, fallbackTitle = "Something went wrong") => {
    ctx.toast({
      variant: "destructive",
      title: fallbackTitle,
      description: [getErrorMessage(error), getErrorReference(error)]
        .filter(Boolean)
        .join(" · "),
    });
  };

  const toastSuccess = (title: string, description?: string) =>
    ctx.toast({ variant: "default", title, description });

  return { toast: ctx.toast, toastError, toastSuccess };
}
