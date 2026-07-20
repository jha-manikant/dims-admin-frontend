"use client";

import { onUnauthorized } from "@/lib/api/client";
import { getMe } from "@/lib/api/me";
import { DEV_AUTH_BYPASS } from "@/lib/auth/devBypass";
import { logout as logoutApi } from "@/lib/api/auth";
import type { MeUser } from "@/lib/api/types";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import {
  createContext,
  useContext,
  useEffect,
  useMemo,
} from "react";

export type AuthStatus = "loading" | "authenticated" | "unauthenticated";

interface AuthContextValue {
  user: MeUser | null;
  permissions: Set<string>;
  status: AuthStatus;
  /** Authenticated but no roles assigned yet. */
  isPendingRole: boolean;
  refetchMe: () => void;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export const ME_QUERY_KEY = ["me"] as const;

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const queryClient = useQueryClient();

  const { data, status: queryStatus, refetch } = useQuery({
    queryKey: ME_QUERY_KEY,
    queryFn: getMe,
    retry: false,
    staleTime: 60_000,
  });

  // Any 401 from any request => drop auth state and bounce to /login. Skipped in
  // dev-bypass mode: there's no backend, so stray 401s from data endpoints must
  // NOT eject the developer to /login.
  useEffect(() => {
    if (DEV_AUTH_BYPASS) return;
    return onUnauthorized(() => {
      queryClient.setQueryData(ME_QUERY_KEY, null);
      router.replace("/login");
    });
  }, [queryClient, router]);

  const logout = async () => {
    try {
      await logoutApi();
    } finally {
      // Force the auth state to unauthenticated WITHOUT re-running the /me
      // observer. `queryClient.clear()` would remove the /me query and the live
      // observer would immediately refetch getMe; if that came back authenticated
      // (browser-cached GET /me, or a cookie not yet cleared), /login would bounce
      // to / while protected pages 401 back to /login — an infinite redirect loop.
      // Seeding /me with null marks it fresh, so no refetch is triggered.
      queryClient.setQueryData(ME_QUERY_KEY, null);
      queryClient.removeQueries({
        predicate: (query) => query.queryKey[0] !== ME_QUERY_KEY[0],
      });
      router.replace("/login");
    }
  };

  const value = useMemo<AuthContextValue>(() => {
    const permissions = new Set(data?.permissions ?? []);
    const status: AuthStatus =
      queryStatus === "pending"
        ? "loading"
        : data
          ? "authenticated"
          : "unauthenticated";
    return {
      user: data?.user ?? null,
      permissions,
      status,
      isPendingRole: status === "authenticated" && permissions.size === 0,
      refetchMe: () => refetch(),
      logout,
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [data, queryStatus]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within an AuthProvider");
  return ctx;
}

/** UX-only permission check. The server enforces authorization on every call. */
export function useHasPermission(permission?: string | null): boolean {
  const { permissions } = useAuth();
  if (!permission) return true;
  return permissions.has(permission);
}
