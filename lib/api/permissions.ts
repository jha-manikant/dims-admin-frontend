import { apiGet } from "./client";
import type { PermissionCatalogItem } from "./types";

export const listPermissions = () =>
  apiGet<{ permissions: PermissionCatalogItem[] }>(
    "/admin/permissions"
  ).then((r) => r.permissions);
