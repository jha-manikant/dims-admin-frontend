// Shared API types, derived from backend/docs/api-docs.md.

export interface MeUser {
  id: string;
  email: string;
  firstName: string | null;
  lastName: string | null;
  isActive: boolean;
  profileImageUrl?: string | null;
  lastLoginAt?: string | null;
}

export interface MeResponse {
  user: MeUser;
  permissions: string[];
}

// ─── Auth ────────────────────────────────────────────────────────────────────

export interface AuthCallbackResponse {
  user: MeUser;
}

// ─── Pagination ──────────────────────────────────────────────────────────────

export interface Paginated<T> {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
}

// ─── Users ───────────────────────────────────────────────────────────────────

export interface AdminUserListItem {
  id: string;
  email: string;
  firstName: string | null;
  lastName: string | null;
  isActive: boolean;
  lastLoginAt: string | null;
  roleNames: string[];
}

export interface AdminUserRole {
  id: string;
  name: string;
  description: string | null;
  isSystemRole: boolean;
}

export interface AdminUserDetail {
  id: string;
  email: string;
  firstName: string | null;
  lastName: string | null;
  profileImageUrl: string | null;
  isActive: boolean;
  lastLoginAt: string | null;
  createdAt: string;
  updatedAt: string;
  roles: AdminUserRole[];
}

export interface ListUsersParams {
  q?: string;
  isActive?: boolean;
  page?: number;
  pageSize?: number;
}

export interface UpdateUserBody {
  firstName?: string | null;
  lastName?: string | null;
  isActive?: boolean;
}

// ─── Roles ───────────────────────────────────────────────────────────────────

export interface RoleListItem {
  id: string;
  name: string;
  description: string | null;
  isSystemRole: boolean;
  isActive: boolean;
  permissionCount: number;
  userCount: number;
}

export interface RolePermission {
  id: string;
  permissionKey: string;
  category: string;
}

export interface RoleDetail {
  id: string;
  name: string;
  description: string | null;
  isSystemRole: boolean;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
  permissions: RolePermission[];
}

export interface CreateRoleBody {
  name: string;
  description?: string | null;
  permissionIds?: string[];
}

export interface UpdateRoleBody {
  name?: string;
  description?: string | null;
  isActive?: boolean;
}

// ─── Permissions catalog ─────────────────────────────────────────────────────

export interface PermissionCatalogItem {
  id: string;
  permissionKey: string;
  category: string;
  description: string;
  isActive: boolean;
}

// ─── Survey Management (Case Management external API) ──────────────────────────

/** A Global Entity (e.g. "Case Management"), as consumed by the Entity dropdown. */
export interface GlobalEntity {
  id: string;
  name: string;
}

/**
 * A Docket from `GET /InitialScreening/GetDockets`. The API returns a numeric
 * `id`; it is normalized to a string so it can be used directly as a form value
 * and stored as `docketType`.
 */
export interface Docket {
  id: string;
  name: string;
  /** "Court" or "Module". */
  type: string;
}

// ─── Error envelope ──────────────────────────────────────────────────────────

export interface ApiValidationIssue {
  path: string;
  message: string;
  code: string;
}

export interface ApiErrorBody {
  success: false;
  message: string;
  code: string;
  requestId?: string;
  details?: {
    issues?: ApiValidationIssue[];
    required?: string;
    missing?: string[];
    [key: string]: unknown;
  };
}
