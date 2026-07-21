/**
 * Frontend mirror of the backend permission catalog.
 *
 * The backend (`PERMISSIONS` in the API) owns real authorization — every call is
 * enforced server-side. This file exists so the UI references typed keys instead
 * of scattered magic strings when hiding pages and actions the user can't use.
 *
 * Keep this in sync with the backend catalog: never rename a key here without the
 * matching backend change. Keys follow the `Resource.Action` convention, and every
 * resource has a `.View` action that is the prerequisite for all its other actions.
 */
export const PERMISSIONS = {
  // ─── Settings (DIMS proxy — no dedicated frontend page yet) ───────────────
  SettingsView: "Settings.View",
  SettingsUpdate: "Settings.Update",

  // ─── Admin Users  (app/admin/users) ───────────────────────────────────────
  UsersView: "Users.View",
  UsersInvite: "Users.Invite",
  UsersEdit: "Users.Edit",
  UsersAssignRoles: "Users.AssignRoles",

  // ─── Admin RBAC Roles  (app/admin/roles) ──────────────────────────────────
  RolesView: "Roles.View",
  RolesManage: "Roles.Manage",

  // ─── Permission catalog  (role editor) ────────────────────────────────────
  PermissionsView: "Permissions.View",

  // ─── Reports (no frontend page yet) ───────────────────────────────────────
  ReportsView: "Reports.View",
  ReportsExport: "Reports.Export",

  // ─── Audit log (no frontend page yet) ─────────────────────────────────────
  AuditView: "Audit.View",

  // ─── Treatment Courts  (app/manage-treatment-courts [+ map-judges]) ───────
  TreatmentCourtsView: "TreatmentCourts.View",
  TreatmentCourtsCreate: "TreatmentCourts.Create",
  TreatmentCourtsEdit: "TreatmentCourts.Edit",
  TreatmentCourtsDelete: "TreatmentCourts.Delete",
  TreatmentCourtsMapJudges: "TreatmentCourts.MapJudges",

  // ─── Treatment Court Users  (manage / replicate / transfer-coordinator) ───
  TreatmentCourtUsersView: "TreatmentCourtUsers.View",
  TreatmentCourtUsersCreate: "TreatmentCourtUsers.Create",
  TreatmentCourtUsersEdit: "TreatmentCourtUsers.Edit",
  TreatmentCourtUsersDelete: "TreatmentCourtUsers.Delete",
  TreatmentCourtUsersReplicate: "TreatmentCourtUsers.Replicate",
  TreatmentCourtUsersTransfer: "TreatmentCourtUsers.Transfer",

  // ─── PPSD Programs  (app/manage-ppsd-programs) ────────────────────────────
  PpsdProgramsView: "PpsdPrograms.View",
  PpsdProgramsCreate: "PpsdPrograms.Create",
  PpsdProgramsEdit: "PpsdPrograms.Edit",
  PpsdProgramsDelete: "PpsdPrograms.Delete",

  // ─── Labs  (app/manage-labs) ──────────────────────────────────────────────
  LabsView: "Labs.View",
  LabsCreate: "Labs.Create",
  LabsEdit: "Labs.Edit",
  LabsDelete: "Labs.Delete",

  // ─── LCMS Confirmation Labs  (app/manage-lcms-confirmation [+ /:id]) ──────
  LcmsLabsView: "LcmsLabs.View",
  LcmsLabsCreate: "LcmsLabs.Create",
  LcmsLabsEdit: "LcmsLabs.Edit",

  // ─── STEPS Entities  (app/manage-steps-entity) ───────────────────────────
  StepsEntitiesView: "StepsEntities.View",
  StepsEntitiesCreate: "StepsEntities.Create",
  StepsEntitiesEdit: "StepsEntities.Edit",
  StepsEntitiesDelete: "StepsEntities.Delete",

  // ─── STEPS Users  (app/manage-steps-users) ───────────────────────────────
  StepsUsersView: "StepsUsers.View",
  StepsUsersCreate: "StepsUsers.Create",
  StepsUsersEdit: "StepsUsers.Edit",
  StepsUsersDelete: "StepsUsers.Delete",

  // ─── Lab Review / Sure App Users  (app/add-user-for-lab-review) ───────────
  LabReviewUsersView: "LabReviewUsers.View",
  LabReviewUsersCreate: "LabReviewUsers.Create",
  LabReviewUsersEdit: "LabReviewUsers.Edit",

  // ─── Agency / Provider  (app/manage-agency-provider) ──────────────────────
  AgencyProvidersView: "AgencyProviders.View",
  AgencyProvidersCreate: "AgencyProviders.Create",
  AgencyProvidersEdit: "AgencyProviders.Edit",
  AgencyProvidersDelete: "AgencyProviders.Delete",

  // ─── Court Roles  (app/manage-roles — DIMS court-side roles, NOT admin RBAC)
  CourtRolesView: "CourtRoles.View",
  CourtRolesCreate: "CourtRoles.Create",
  CourtRolesEdit: "CourtRoles.Edit",

  // ─── Analytics: Pooled Users  (app/analytics-pooled-users) ────────────────
  AnalyticsPooledUsersView: "AnalyticsPooledUsers.View",
  AnalyticsPooledUsersCreate: "AnalyticsPooledUsers.Create",
  AnalyticsPooledUsersEdit: "AnalyticsPooledUsers.Edit",
  AnalyticsPooledUsersDelete: "AnalyticsPooledUsers.Delete",

  // ─── Analytics: Sessions  (app/analytics-sessions — read-only) ────────────
  AnalyticsSessionsView: "AnalyticsSessions.View",

  // ─── Map Data Points  (app/manage-data-points) ───────────────────────────
  DataPointMappingsView: "DataPointMappings.View",
  DataPointMappingsManage: "DataPointMappings.Manage",

  // ─── Data Transfer Templates  (app/data-transfer-template) ───────────────
  DataTransferTemplatesView: "DataTransferTemplates.View",
  DataTransferTemplatesManage: "DataTransferTemplates.Manage",
} as const;

export type PermissionKey = (typeof PERMISSIONS)[keyof typeof PERMISSIONS];

/** All catalog keys as a flat, readonly array. */
export const ALL_PERMISSION_KEYS: readonly PermissionKey[] =
  Object.values(PERMISSIONS);

// ─── Dependency helpers ─────────────────────────────────────────────────────
// Keys follow `Resource.Action`; `View` is the prerequisite for every other
// action on the same resource. These helpers derive that relationship so no
// hand-maintained dependency table is needed.

/** The resource portion of a key, e.g. `"Users.Edit"` → `"Users"`. */
export function resourceOf(key: string): string {
  return key.split(".")[0] ?? key;
}

/** The action portion of a key, e.g. `"Users.Edit"` → `"Edit"`. */
export function actionOf(key: string): string {
  return key.split(".")[1] ?? "";
}

/** Whether a key is the `View` action for its resource. */
export function isViewKey(key: string): boolean {
  return actionOf(key) === "View";
}

/** The `View` key that is the prerequisite for `key`, e.g. `"Users.View"`. */
export function viewKeyOf(key: string): string {
  return `${resourceOf(key)}.View`;
}
