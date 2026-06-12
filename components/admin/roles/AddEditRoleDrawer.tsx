"use client";

import DrawerFormSkeleton from "@/components/admin/DrawerFormSkeleton";
import { SlideDialog } from "@/components/common/SideDialog";
import FormInput from "@/components/common/form/FormInput";
import FormTextarea from "@/components/common/form/FormTextarea";
import FormToggle from "@/components/common/form/FormToggle";
import { useToast } from "@/components/common/toast/useToast";
import { Button } from "@/components/ui/button";
import { listPermissions } from "@/lib/api/permissions";
import {
  createRole,
  getRole,
  setRolePermissions,
  updateRole,
} from "@/lib/api/roles";
import type { PermissionCatalogItem } from "@/lib/api/types";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useRef, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import PermissionMatrix from "./PermissionMatrix";

interface AddEditRoleDrawerProps {
  isOpen: boolean;
  mode: "add" | "edit";
  roleId: string | null;
  /** Whether the user can mutate roles (Roles.Manage). View-only otherwise. */
  canManage: boolean;
  onClose: () => void;
}

interface RoleFormValues {
  name: string;
  description: string;
  isActive: boolean;
}

const FORM_ID = "add-edit-admin-role-form";

export default function AddEditRoleDrawer({
  isOpen,
  mode,
  roleId,
  canManage,
  onClose,
}: AddEditRoleDrawerProps) {
  const queryClient = useQueryClient();
  const { toastError, toastSuccess } = useToast();
  // Editable permission selection lives in a keyed child (PermissionEditor) and
  // is mirrored here via a ref so submit can read it without re-rendering on
  // every checkbox toggle.
  const selectedPermRef = useRef<string[]>([]);

  const {
    data: permissions = [],
    isLoading: permissionsLoading,
    isError: permissionsError,
    error: permissionsErrorObj,
    refetch: refetchPermissions,
  } = useQuery({
    queryKey: ["permissions"],
    queryFn: listPermissions,
    enabled: isOpen,
  });

  const { data: role, isLoading: roleLoading } = useQuery({
    queryKey: ["role", roleId],
    queryFn: () => getRole(roleId as string),
    enabled: isOpen && mode === "edit" && !!roleId,
  });

  const isSystemRole = role?.isSystemRole ?? false;
  const readOnly = !canManage;
  const lockMeta = readOnly || isSystemRole;

  const {
    control,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<RoleFormValues>({
    defaultValues: { name: "", description: "", isActive: true },
  });

  // Sync the form whenever the drawer opens or data loads. Permission selection
  // is initialised by the keyed PermissionEditor below; we mirror its starting
  // value into the ref here (a ref write, not setState, so no cascading render).
  useEffect(() => {
    if (!isOpen) return;
    if (mode === "add") {
      reset({ name: "", description: "", isActive: true });
      selectedPermRef.current = [];
    } else if (role) {
      reset({
        name: role.name,
        description: role.description ?? "",
        isActive: role.isActive,
      });
      selectedPermRef.current = role.permissions.map((p) => p.id);
    }
  }, [isOpen, mode, role, reset]);

  const mutation = useMutation({
    mutationFn: async (values: RoleFormValues) => {
      const permissionIds = selectedPermRef.current;
      if (mode === "add") {
        await createRole({
          name: values.name.trim(),
          description: values.description.trim() || null,
          permissionIds,
        });
        return;
      }
      // Edit: system roles only allow description changes.
      await updateRole(
        roleId as string,
        isSystemRole
          ? { description: values.description.trim() || null }
          : {
              name: values.name.trim(),
              description: values.description.trim() || null,
              isActive: values.isActive,
            }
      );
      await setRolePermissions(roleId as string, permissionIds);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["roles"] });
      if (roleId) queryClient.invalidateQueries({ queryKey: ["role", roleId] });
      toastSuccess(mode === "add" ? "Role created" : "Role updated");
      onClose();
    },
    onError: (error) =>
      toastError(
        error,
        mode === "add" ? "Failed to create role" : "Failed to update role"
      ),
  });

  const title =
    mode === "add" ? "Add Role" : readOnly ? "Role Details" : "Edit Role";

  return (
    <SlideDialog
      isOpen={isOpen}
      onClose={onClose}
      title={title}
      width="max-w-2xl"
      footerActions={
        <>
          <Button variant="outline" type="button" onClick={onClose}>
            {readOnly ? "Close" : "Cancel"}
          </Button>
          {!readOnly && (
            <Button
              variant="default"
              type="submit"
              form={FORM_ID}
              disabled={mutation.isPending || (mode === "edit" && roleLoading)}
            >
              {mutation.isPending
                ? "Saving…"
                : mode === "add"
                ? "Create"
                : "Save"}
            </Button>
          )}
        </>
      }
    >
      {mode === "edit" && roleLoading ? (
        <DrawerFormSkeleton variant="role" />
      ) : (
        <form
          id={FORM_ID}
          onSubmit={handleSubmit((v) => mutation.mutate(v))}
          className="flex flex-col gap-5"
        >
          <Controller
            name="name"
            control={control}
            rules={{
              required: "Role name is required",
              maxLength: { value: 100, message: "Max 100 characters" },
            }}
            render={({ field }) => (
              <FormInput
                {...field}
                label="Role Name"
                required
                placeholder="Role Name"
                disabled={lockMeta}
                error={errors.name?.message}
              />
            )}
          />

          <Controller
            name="description"
            control={control}
            rules={{ maxLength: { value: 500, message: "Max 500 characters" } }}
            render={({ field }) => (
              <FormTextarea
                {...field}
                label="Description"
                placeholder="Describe what this role can do"
                disabled={readOnly}
                rows={3}
                error={errors.description?.message}
              />
            )}
          />

          {mode === "edit" && (
            <Controller
              name="isActive"
              control={control}
              render={({ field }) => (
                <FormToggle
                  label="Status"
                  checked={field.value}
                  onCheckedChange={field.onChange}
                  disabled={lockMeta}
                />
              )}
            />
          )}

          {isSystemRole && !readOnly && (
            <p className="rounded-md bg-amber-50 px-3 py-2 text-xs text-amber-700">
              This is a built-in system role. Only its description and
              permissions can be changed.
            </p>
          )}

          <div className="border-t border-gray-100 pt-5">
            <h3 className="mb-3 text-sm font-semibold text-gray-900">
              Permissions
            </h3>
            {permissionsLoading ? (
              <div className="flex flex-col gap-3">
                {[0, 1].map((i) => (
                  <div
                    key={i}
                    className="h-24 animate-pulse rounded-lg bg-gray-100"
                  />
                ))}
              </div>
            ) : permissionsError ? (
              <div className="rounded-lg border border-red-100 bg-red-50 px-4 py-3 text-sm text-red-700">
                <p className="font-medium">Couldn’t load permissions.</p>
                <p className="mt-0.5 text-xs text-red-600">
                  {permissionsErrorObj instanceof Error
                    ? permissionsErrorObj.message
                    : "Please try again."}
                </p>
                <button
                  type="button"
                  onClick={() => refetchPermissions()}
                  className="mt-2 text-xs font-medium text-dims-primary hover:underline"
                >
                  Retry
                </button>
              </div>
            ) : permissions.length === 0 ? (
              <p className="rounded-lg border border-gray-200 bg-gray-50 px-4 py-3 text-sm text-gray-500">
                No permissions are available to assign.
              </p>
            ) : (
              <PermissionEditor
                key={mode === "edit" ? roleId ?? "edit" : "add"}
                permissions={permissions}
                initialIds={
                  mode === "add" ? [] : role?.permissions.map((p) => p.id) ?? []
                }
                disabled={readOnly}
                onChange={(ids) => {
                  selectedPermRef.current = ids;
                }}
              />
            )}
          </div>
        </form>
      )}
    </SlideDialog>
  );
}

/**
 * Holds the editable permission selection in local state, re-initialised when
 * remounted (via `key`) for a different role. Reports changes upward through
 * `onChange` (a ref write) so the parent never re-renders per checkbox toggle.
 */
function PermissionEditor({
  permissions,
  initialIds,
  disabled,
  onChange,
}: {
  permissions: PermissionCatalogItem[];
  initialIds: string[];
  disabled?: boolean;
  onChange: (ids: string[]) => void;
}) {
  const [ids, setIds] = useState<Set<string>>(() => new Set(initialIds));

  const handleChange = (next: Set<string>) => {
    setIds(next);
    onChange([...next]);
  };

  return (
    <PermissionMatrix
      permissions={permissions}
      selectedIds={ids}
      onChange={handleChange}
      disabled={disabled}
    />
  );
}
