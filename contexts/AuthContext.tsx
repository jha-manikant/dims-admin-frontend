"use client";

import { onUnauthorized } from "@/lib/api/client";
import { getMe } from "@/lib/api/me";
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

  // Any 401 from any request => drop auth state and bounce to /login.
  useEffect(() => {
    return onUnauthorized(() => {
      queryClient.setQueryData(ME_QUERY_KEY, null);
      router.replace("/login");
    });
  }, [queryClient, router]);

  const logout = async () => {
    try {
      await logoutApi();
    } finally {
      queryClient.clear();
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
