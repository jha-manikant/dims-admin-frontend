"use client";

import { useAuth } from "@/contexts/AuthContext";
import PendingRoleScreen from "@/components/auth/PendingRoleScreen";
import { useRouter } from "next/navigation";
import { useEffect } from "react";

/**
 * Gates the authenticated admin chrome. Guarding is client-side because the
 * session cookie is HttpOnly and validated server-side — this is UX only; the
 * backend enforces authorization on every request.
 */
export default function ProtectedShell({
  children,
}: {
  children: React.ReactNode;
}) {
  const { status, isPendingRole } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (status === "unauthenticated") {
      router.replace("/login");
    }
  }, [status, router]);

  if (status === "loading") {
    return (
      <div className="flex h-screen items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-dims-primary border-t-transparent" />
      </div>
    );
  }

  if (status === "unauthenticated") {
    return null; // redirect in-flight
  }

  if (isPendingRole) {
    return <PendingRoleScreen />;
  }

  return <>{children}</>;
}
