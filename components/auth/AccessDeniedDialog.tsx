"use client";

import { ConfirmDialog } from "@/components/common/ConfirmDialog";

interface AccessDeniedDialogProps {
  isOpen: boolean;
  onClose: () => void;
  /** Override the default message. */
  message?: string;
}

/**
 * Fallback "Access Denied" dialog for when an action is attempted but denied
 * (e.g. a backend 403). The normal flow hides controls the user can't use, so
 * this is a safety net rather than part of the happy path. OK-only.
 */
export default function AccessDeniedDialog({
  isOpen,
  onClose,
  message = "You don't have permission to do that.",
}: AccessDeniedDialogProps) {
  return (
    <ConfirmDialog
      isOpen={isOpen}
      onClose={onClose}
      onConfirm={onClose}
      title="Access Denied"
      description={message}
      confirmLabel="OK"
      cancelLabel="Close"
      variant="default"
    />
  );
}
