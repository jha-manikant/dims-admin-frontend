"use client";

import { useState } from "react";
import { DataTable } from "@/components/common/data-table/DataTable";
import type { Column } from "@/components/common/data-table/types";
import {
  analyticsPooledUsersDummyData,
  createAnalyticsPooledUsersColumns,
  LICENSE_CODE_OPTIONS,
  PooledUser,
  STATUS_OPTIONS,
} from "@/components/analytics-pooled-users/analyticsPooledUsersUtils";
import FormSelect from "@/components/common/form/FormSelect";
import { Button } from "@/components/ui/button";

interface AnalyticsPooledUsersDTProps {
  onEdit: (row: PooledUser) => void;
}

function AnalyticsPooledUsersDT({ onEdit }: AnalyticsPooledUsersDTProps) {
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);
  const [sortColumn, setSortColumn] = useState<string | undefined>();
  const [sortDirection, setSortDirection] = useState<"asc" | "desc" | null>(null);
  const [search, setSearch] = useState("");
  const [licenseFilter, setLicenseFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");

  const handleSort = (columnKey: string, direction: "asc" | "desc" | null) => {
    setSortColumn(columnKey);
    setSortDirection(direction);
  };

  const handleColumnAction = (action: string, row: PooledUser) => {
    if (action === "edit") onEdit(row);
  };

  const handleClearFilters = () => {
    setSearch("");
    setLicenseFilter("all");
    setStatusFilter("all");
  };

  const filteredData = analyticsPooledUsersDummyData.filter((row) => {
    const matchesSearch =
      !search ||
      row.userName.toLowerCase().includes(search.toLowerCase()) ||
      row.licenseCode.toLowerCase().includes(search.toLowerCase());
    const matchesLicense =
      licenseFilter === "all" || row.licenseCode === licenseFilter;
    const matchesStatus =
      statusFilter === "all" || row.status === statusFilter;
    return matchesSearch && matchesLicense && matchesStatus;
  });

  const filterBar = (
    <div className="flex flex-wrap items-center gap-3">
      <div className="flex items-center gap-2">
        <span className="text-sm font-semibold text-dims-text-dark">Search:</span>
        <input
          type="text"
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setCurrentPage(1);
          }}
          placeholder="Search by user name, license code..."
          className="h-9 w-72 px-3 rounded-md border border-gray-300 bg-transparent text-sm outline-none focus:border-dims-primary focus:ring-1 focus:ring-dims-primary"
        />
      </div>

      <div className="flex items-center gap-2">
        <span className="text-sm font-semibold text-dims-text-dark">License Code:</span>
        <div className="w-44">
          <FormSelect
            options={LICENSE_CODE_OPTIONS}
            value={licenseFilter}
            onValueChange={(v) => {
              setLicenseFilter(v);
              setCurrentPage(1);
            }}
            triggerClassName="h-9 bg-transparent"
          />
        </div>
      </div>

      <div className="flex items-center gap-2">
        <span className="text-sm font-semibold text-dims-text-dark">Status:</span>
        <div className="w-36">
          <FormSelect
            options={STATUS_OPTIONS}
            value={statusFilter}
            onValueChange={(v) => {
              setStatusFilter(v);
              setCurrentPage(1);
            }}
            triggerClassName="h-9 bg-transparent"
          />
        </div>
      </div>

      <Button variant="secondary" size="sm" onClick={handleClearFilters}>
        Clear Filters
      </Button>
    </div>
  );

  return (
    <DataTable
      title={`${filteredData.length} Pooled Users`}
      selectedItemName="Pooled User"
      columns={
        createAnalyticsPooledUsersColumns(
          handleColumnAction
        ) as unknown as Column<Record<string, unknown>>[]
      }
      data={filteredData as unknown as Record<string, unknown>[]}
      showActions={false}
      showCheckbox={false}
      onSort={handleSort}
      sortColumn={sortColumn}
      sortDirection={sortDirection}
      onRowAction={() => {}}
      itemsPerPage={itemsPerPage}
      currentPage={currentPage}
      totalItems={filteredData.length}
      onPageChange={setCurrentPage}
      onItemsPerPageChange={setItemsPerPage}
      onSearch={() => {}}
      actionTop={[filterBar]}
    />
  );
}

export default AnalyticsPooledUsersDT;
