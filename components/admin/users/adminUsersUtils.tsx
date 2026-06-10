import { Badge } from "@/components/ui/badge";
import IconButton from "@/components/common/IconButton";
import StatusChip from "@/components/common/StatusChip";
import type { Column } from "@/components/common/data-table/types";
import type { AdminUserListItem } from "@/lib/api/types";
import { PencilIcon } from "lucide-react";
import { formatDateTime, fullName } from "@/components/admin/formatters";

export const createAdminUsersColumns = (
  onEdit: (row: AdminUserListItem) => void
): Column<Record<string, unknown>>[] => {
  const columns: Column<AdminUserListItem>[] = [
    {
      key: "email",
      header: "Email",
      sortable: true,
      minWidth: "220px",
    },
    {
      key: "name",
      header: "Name",
      minWidth: "160px",
      render: (_, row) => fullName(row.firstName, row.lastName),
    },
    {
      key: "roleNames",
      header: "Roles",
      minWidth: "180px",
      render: (_, row) => {
        const roles = row.roleNames ?? [];
        if (roles.length === 0)
          return <span className="text-gray-400">No roles</span>;
        return (
          <div className="flex flex-wrap gap-1">
            {roles.map((role) => (
              <Badge key={role} variant="secondary">
                {role}
              </Badge>
            ))}
          </div>
        );
      },
    },
    {
      key: "isActive",
      header: "Status",
      width: "120px",
      minWidth: "120px",
      render: (_, row) =>
        row.isActive ? (
          <StatusChip label="Active" color="teal" />
        ) : (
          <StatusChip label="Inactive" color="gray" />
        ),
    },
    {
      key: "lastLoginAt",
      header: "Last Login",
      minWidth: "170px",
      render: (_, row) => formatDateTime(row.lastLoginAt),
    },
    {
      key: "actions",
      header: "Actions",
      width: "80px",
      minWidth: "80px",
      sortable: false,
      render: (_, row) => (
        <IconButton
          icon={<PencilIcon size={15} />}
          color="teal"
          variant="ghost"
          tooltip="Edit"
          onClick={() => onEdit(row)}
        />
      ),
    },
  ];
  return columns as unknown as Column<Record<string, unknown>>[];
};

export const USER_STATUS_FILTER_OPTIONS = [
  { label: "All", value: "all" },
  { label: "Active", value: "active" },
  { label: "Inactive", value: "inactive" },
];
