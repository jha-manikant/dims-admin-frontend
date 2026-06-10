import { apiDelete, apiGet, apiPatch, apiPost } from "./client";
import type {
  AdminUserDetail,
  AdminUserListItem,
  ListUsersParams,
  Paginated,
  UpdateUserBody,
} from "./types";

export const listUsers = (params: ListUsersParams = {}) =>
  apiGet<Paginated<AdminUserListItem>>("/admin/users", {
    query: {
      q: params.q,
      // Backend expects the string forms "true" / "false", not booleans.
      isActive:
        params.isActive === undefined ? undefined : String(params.isActive),
      page: params.page,
      pageSize: params.pageSize,
    },
  });

export const getUser = (id: string) =>
  apiGet<{ user: AdminUserDetail }>(`/admin/users/${id}`).then((r) => r.user);

export const updateUser = (id: string, body: UpdateUserBody) =>
  apiPatch<{ user: AdminUserDetail }>(`/admin/users/${id}`, body).then(
    (r) => r.user
  );

export const assignRoles = (id: string, roleIds: string[]) =>
  apiPost<{ user: AdminUserDetail }>(`/admin/users/${id}/roles`, {
    roleIds,
  }).then((r) => r.user);

export const revokeRole = (id: string, roleId: string) =>
  apiDelete<{ user: AdminUserDetail }>(
    `/admin/users/${id}/roles/${roleId}`
  ).then((r) => r.user);
