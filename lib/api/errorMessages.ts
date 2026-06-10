import { ApiError } from "./client";

/** Stable error-code → friendly message map. */
const MESSAGES: Record<string, string> = {
  HD_MISMATCH: "Use your organization account to sign in.",
  ACCOUNT_INACTIVE: "Your account has been deactivated. Contact an administrator.",
  UNAUTHORIZED: "Your session has expired. Please sign in again.",
  PERMISSION_DENIED: "You don't have permission to do that.",
  FORBIDDEN: "You don't have permission to do that.",
  SYSTEM_ROLE_IMMUTABLE: "Built-in system roles cannot be modified.",
  CONFLICT: "That name is already in use.",
  NOT_FOUND: "The requested item could not be found.",
  RATE_LIMITED: "Too many attempts. Please wait a moment and try again.",
  VALIDATION_ERROR: "Please correct the highlighted fields.",
  INTERNAL_ERROR: "Something went wrong on our end. Please try again.",
};

/** Resolve a user-facing message from any thrown error. */
export function getErrorMessage(error: unknown): string {
  if (error instanceof ApiError) {
    if (error.code === "VALIDATION_ERROR" && error.issues.length > 0) {
      return error.issues.map((i) => i.message).join(" ");
    }
    return MESSAGES[error.code] ?? error.message;
  }
  if (error instanceof Error) return error.message;
  return "An unexpected error occurred.";
}

/** A short support reference (the backend requestId) when present. */
export function getErrorReference(error: unknown): string | undefined {
  if (error instanceof ApiError && error.requestId) {
    return `Ref: ${error.requestId}`;
  }
  return undefined;
}
