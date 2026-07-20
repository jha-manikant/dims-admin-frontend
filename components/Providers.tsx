"use client";

import { AuthProvider } from "@/contexts/AuthContext";
import { DataPointMappingsProvider } from "@/contexts/DataPointMappingsContext";
import { ToastProvider } from "@/components/common/toast/ToastProvider";
import AppShell from "@/components/layout-main/AppShell";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useState } from "react";

export default function Providers({
  children,
}: {
  children: React.ReactNode;
}) {
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: { retry: 1, refetchOnWindowFocus: false },
        },
      })
  );

  return (
    <QueryClientProvider client={queryClient}>
      <ToastProvider>
        <AuthProvider>
          <DataPointMappingsProvider>
            <AppShell>{children}</AppShell>
          </DataPointMappingsProvider>
        </AuthProvider>
      </ToastProvider>
    </QueryClientProvider>
  );
}
