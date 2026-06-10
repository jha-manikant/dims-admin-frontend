import { apiDelete, apiGet, apiPatch, apiPost, apiPut } from "./client";
import type {
  CreateRoleBody,
  RoleDetail,
  RoleListItem,
  UpdateRoleBody,
} from "./types";

export const listRoles = () =>
  apiGet<{ roles: RoleListItem[] }>("/admin/roles").then((r) => r.roles);

export const getRole = (id: string) =>
  apiGet<{ role: RoleDetail }>(`/admin/roles/${id}`).then((r) => r.role);

export const createRole = (body: CreateRoleBody) =>
  apiPost<{ role: RoleDetail }>("/admin/roles", body).then((r) => r.role);

export const updateRole = (id: string, body: UpdateRoleBody) =>
  apiPatch<{ role: RoleDetail }>(`/admin/roles/${id}`, body).then(
    (r) => r.role
  );

export const deleteRole = (id: string) =>
  apiDelete<void>(`/admin/roles/${id}`);

export const setRolePermissions = (id: string, permissionIds: string[]) =>
  apiPut<{ role: RoleDetail }>(`/admin/roles/${id}/permissions`, {
    permissionIds,
  }).then((r) => r.role);
