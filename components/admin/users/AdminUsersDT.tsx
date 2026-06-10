"use client";

import { DataTable } from "@/components/common/data-table/DataTable";
import FormInput from "@/components/common/form/FormInput";
import StatusFilterButton from "@/components/common/StatusFilterButton";
import type { AdminUserListItem } from "@/lib/api/types";
import { Search } from "lucide-react";
import {
  createAdminUsersColumns,
  USER_STATUS_FILTER_OPTIONS,
} from "./adminUsersUtils";

interface AdminUsersDTProps {
  items: AdminUserListItem[];
  total: number;
  isLoading: boolean;
  search: string;
  onSearchChange: (value: string) => void;
  status: string;
  onStatusChange: (value: string) => void;
  page: number;
  pageSize: number;
  onPageChange: (page: number) => void;
  onPageSizeChange: (pageSize: number) => void;
  onEdit: (row: AdminUserListItem) => void;
}

export default function AdminUsersDT({
  items,
  total,
  isLoading,
  search,
  onSearchChange,
  status,
  onStatusChange,
  page,
  pageSize,
  onPageChange,
  onPageSizeChange,
  onEdit,
}: AdminUsersDTProps) {
  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between gap-4">
        <div className="relative w-full max-w-xs">
          <Search
            size={16}
            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
          />
          <FormInput
            placeholder="Search by name or email"
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            className="pl-9"
          />
        </div>
        <StatusFilterButton
          options={USER_STATUS_FILTER_OPTIONS}
          value={status}
          onChange={onStatusChange}
        />
      </div>

      <DataTable<Record<string, unknown>>
        title={`${total} Users`}
        selectedItemName="User"
        columns={createAdminUsersColumns(onEdit)}
        data={items as unknown as Record<string, unknown>[]}
        rowKey={(row) => (row as unknown as AdminUserListItem).id}
        showCheckbox={false}
        showActions={false}
        clientPagination={false}
        isLoading={isLoading}
        totalItems={total}
        currentPage={page}
        itemsPerPage={pageSize}
        onPageChange={onPageChange}
        onItemsPerPageChange={onPageSizeChange}
        emptyMessage="No users found"
      />
    </div>
  );
}
