"use client";

import { useHasPermission } from "@/contexts/AuthContext";

interface PermissionGateProps {
  permission: string;
  children: React.ReactNode;
  /** Rendered when the permission is missing (default: nothing). */
  fallback?: React.ReactNode;
}

/**
 * Hides UI when the current user lacks a permission. UX-only — the backend
 * still enforces authorization on every call.
 */
export default function PermissionGate({
  permission,
  children,
  fallback = null,
}: PermissionGateProps) {
  const allowed = useHasPermission(permission);
  return <>{allowed ? children : fallback}</>;
}
