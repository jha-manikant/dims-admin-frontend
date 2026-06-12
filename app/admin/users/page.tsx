"use client";

import AdminUsersDT from "@/components/admin/users/AdminUsersDT";
import EditAdminUserDrawer from "@/components/admin/users/EditAdminUserDrawer";
import NoAccessCard from "@/components/auth/NoAccessCard";
import PageHeader from "@/components/common/PageHeader";
import { useHasPermission } from "@/contexts/AuthContext";
import type { AdminUserListItem } from "@/lib/api/types";
import { listUsers } from "@/lib/api/users";
import { PERMISSIONS } from "@/lib/auth/permissions";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { useEffect, useMemo, useState } from "react";

function statusToIsActive(status: string): boolean | undefined {
  if (status === "active") return true;
  if (status === "inactive") return false;
  return undefined;
}

export default function AdminUsersPage() {
  const canView = useHasPermission(PERMISSIONS.UsersView);

  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [status, setStatus] = useState("all");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(25);

  const [selectedUserId, setSelectedUserId] = useState<string | null>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);

  // Debounce the search box so we don't refetch on every keystroke. Resetting
  // to page 1 happens inside the debounce callback (and the other handlers) so
  // we never call setState synchronously from an effect body.
  useEffect(() => {
    const t = setTimeout(() => {
      setDebouncedSearch(search);
      setPage(1);
    }, 350);
    return () => clearTimeout(t);
  }, [search]);

  const handleStatusChange = (value: string) => {
    setStatus(value);
    setPage(1);
  };

  const handlePageSizeChange = (size: number) => {
    setPageSize(size);
    setPage(1);
  };

  const params = useMemo(
    () => ({
      q: debouncedSearch || undefined,
      isActive: statusToIsActive(status),
      page,
      pageSize,
    }),
    [debouncedSearch, status, page, pageSize]
  );

  const { data, isLoading, isFetching } = useQuery({
    queryKey: ["users", params],
    queryFn: () => listUsers(params),
    enabled: canView,
    placeholderData: keepPreviousData,
  });

  const handleEdit = (row: AdminUserListItem) => {
    setSelectedUserId(row.id);
    setDrawerOpen(true);
  };

  if (!canView) {
    return <NoAccessCard message="You don't have permission to view users." />;
  }

  return (
    <div>
      <PageHeader pageTitle="Admin Users" />

      <AdminUsersDT
        items={data?.items ?? []}
        total={data?.total ?? 0}
        isLoading={isLoading || isFetching}
        search={search}
        onSearchChange={setSearch}
        status={status}
        onStatusChange={handleStatusChange}
        page={page}
        pageSize={pageSize}
        onPageChange={setPage}
        onPageSizeChange={handlePageSizeChange}
        onEdit={handleEdit}
      />

      <EditAdminUserDrawer
        isOpen={drawerOpen}
        userId={selectedUserId}
        onClose={() => setDrawerOpen(false)}
      />
    </div>
  );
}
