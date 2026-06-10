import { Badge } from "@/components/ui/badge";
import IconButton from "@/components/common/IconButton";
import StatusChip from "@/components/common/StatusChip";
import type { Column } from "@/components/common/data-table/types";
import type { RoleListItem } from "@/lib/api/types";
import { PencilIcon, Trash2 } from "lucide-react";

interface RoleColumnHandlers {
  onEdit: (row: RoleListItem) => void;
  onDelete: (row: RoleListItem) => void;
  canManage: boolean;
}

export const createAdminRolesColumns = ({
  onEdit,
  onDelete,
  canManage,
}: RoleColumnHandlers): Column<Record<string, unknown>>[] => {
  const columns: Column<RoleListItem>[] = [
    {
      key: "name",
      header: "Role",
      sortable: true,
      minWidth: "200px",
      render: (_, role) => (
        <div className="flex items-center gap-2">
          <span className="font-medium text-gray-900">{role.name}</span>
          {role.isSystemRole && <Badge variant="secondary">System</Badge>}
        </div>
      ),
    },
    {
      key: "description",
      header: "Description",
      minWidth: "240px",
      render: (_, role) =>
        role.description ? (
          <span className="text-gray-600">{role.description}</span>
        ) : (
          <span className="text-gray-400">—</span>
        ),
    },
    {
      key: "permissionCount",
      header: "Permissions",
      width: "120px",
      minWidth: "120px",
    },
    {
      key: "userCount",
      header: "Users",
      width: "100px",
      minWidth: "100px",
    },
    {
      key: "isActive",
      header: "Status",
      width: "120px",
      minWidth: "120px",
      render: (_, role) =>
        role.isActive ? (
          <StatusChip label="Active" color="teal" />
        ) : (
          <StatusChip label="Inactive" color="gray" />
        ),
    },
    {
      key: "actions",
      header: "Actions",
      width: "110px",
      minWidth: "110px",
      sortable: false,
      render: (_, role) => (
        <div className="flex items-center gap-1">
          <IconButton
            icon={<PencilIcon size={15} />}
            color="teal"
            variant="ghost"
            tooltip={canManage ? "Edit" : "View"}
            onClick={() => onEdit(role)}
          />
          {canManage && !role.isSystemRole && (
            <IconButton
              icon={<Trash2 size={15} />}
              color="red"
              variant="ghost"
              tooltip="Delete"
              onClick={() => onDelete(role)}
            />
          )}
        </div>
      ),
    },
  ];
  return columns as unknown as Column<Record<string, unknown>>[];
};
