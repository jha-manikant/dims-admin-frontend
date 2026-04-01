// ─── Default Permission Roles ────────────────────────────────────────────────

export const DEFAULT_PERMISSION_ROLES = [
  "Attorney",
  "CASA",
  "Contract Manager",
  "Counselor",
  "Court Admin",
  "Custom Role",
  "Detective",
  "Evaluator",
  "Juvenile Officer",
  "Judicial Clerk",
  "Field Support Specialist",
  "Judge",
  "Law Clerk",
  "Life Coach",
  "Social Worker",
  "Parole Officer",
  "Law Enforcement",
  "Primary Case Manager",
  "Probation Officer",
  "Prosecutor",
  "Public Defender",
  "Secondary Case Manager",
  "State Coordinator",
  "Supervisor",
  "Treatment Provider",
  "Veteran Mentor",
  "Veteran Mentor Coordinator",
  "Veterans Justice Outreach Specialist",
  "Veterans Service Officer",
  "Life Skills Provider",
  "Case Worker",
  "Sponsor",
  "Guardian Ad Litem",
  "Substitute Judge",
  "Judge Assistant",
  "Mental Health Treatment Provider",
  "Parent Mentor",
  "Peer Support",
  "School Representative",
] as const;

// ─── Page Permission Tables ─────────────────────────────────────────────────

export type PermissionAction = "view" | "add" | "edit" | "delete";

export interface PagePermissionEntry {
  page: string;
  actions: PermissionAction[];
}

export interface PagePermissionSection {
  title: string;
  pages: PagePermissionEntry[];
}

export const PAGE_PERMISSION_SECTIONS: PagePermissionSection[] = [
  {
    title: "Settings and User Management",
    pages: [
      { page: "Bulk Tasks", actions: ["view", "edit"] },
      { page: "Court Analytics", actions: ["view"] },
      { page: "Manage-CourtDocket", actions: ["view"] },
      { page: "Manage-Dockets", actions: ["edit"] },
      { page: "Manage-Roles", actions: ["view", "add", "edit", "delete"] },
      { page: "Manage-Transfer", actions: ["edit"] },
      {
        page: "Manage-TreatmentProvider",
        actions: ["view", "add", "edit", "delete"],
      },
      { page: "Manage-Users", actions: ["view", "add", "edit", "delete"] },
      { page: "Reports", actions: ["view"] },
      { page: "System Setting", actions: ["view", "edit", "delete"] },
    ],
  },
  {
    title: "Screen Participant",
    pages: [
      { page: "Current Participants", actions: ["view", "edit"] },
      { page: "Discharge Tab", actions: ["view"] },
      { page: "Pause Tab", actions: ["view"] },
      { page: "Pending Screening", actions: ["view"] },
      { page: "Reject Tab", actions: ["view"] },
      { page: "Screening Clients", actions: ["view", "add", "edit"] },
    ],
  },
  {
    title: "Participant Menu",
    pages: [
      { page: "Accounting", actions: ["view", "add", "edit", "delete"] },
      { page: "Affirmation", actions: ["view", "add"] },
      {
        page: "Alcohol Monitoring",
        actions: ["view", "add", "edit", "delete"],
      },
      {
        page: "Ancillary Services",
        actions: ["view", "add", "edit", "delete"],
      },
      {
        page: "Associated and Related parties",
        actions: ["view", "add", "edit", "delete"],
      },
      {
        page: "Behavioral Change",
        actions: ["view", "add", "edit", "delete"],
      },
      { page: "Case Planning", actions: ["view", "add", "edit", "delete"] },
      { page: "Clients Analytics", actions: ["view"] },
      {
        page: "Clients Dashboard",
        actions: ["view", "add", "edit", "delete"],
      },
      { page: "Community Services", actions: ["view", "add", "edit"] },
      { page: "Criminal History", actions: ["view", "add", "edit"] },
      { page: "Discharge", actions: ["view", "add"] },
      { page: "Document", actions: ["view", "add", "edit"] },
      { page: "DUI-Education", actions: ["view", "edit", "delete"] },
      { page: "DUI-FieldVisit", actions: ["view", "add", "edit", "delete"] },
      {
        page: "Employment History",
        actions: ["view", "add", "edit", "delete"],
      },
      { page: "Event", actions: ["view", "add", "edit", "delete"] },
      {
        page: "Field Services Dashboard",
        actions: ["view", "add", "edit", "delete"],
      },
      { page: "Incentives", actions: ["view", "add", "edit", "delete"] },
      { page: "Journal", actions: ["view", "add", "edit", "delete"] },
      {
        page: "Local Assessment/Screener",
        actions: ["view", "add", "edit", "delete"],
      },
      { page: "MAT-Profile", actions: ["view", "add", "edit"] },
      { page: "Medical History", actions: ["view", "add", "edit"] },
      {
        page: "Mentor Management",
        actions: ["view", "add", "edit", "delete"],
      },
      { page: "Phase Review", actions: ["view", "add", "edit", "delete"] },
      {
        page: "Points Management",
        actions: ["view", "add", "edit", "delete"],
      },
      { page: "Program Refusal", actions: ["view", "add", "edit", "delete"] },
      { page: "Recovery Management", actions: ["view", "edit"] },
      {
        page: "Sanctions / Therapeutic Response",
        actions: ["view", "add", "edit", "delete"],
      },
      {
        page: "Service Adjustment",
        actions: ["view", "add", "edit", "delete"],
      },
      {
        page: "Substance Abuse Testing",
        actions: ["view", "add", "edit", "delete"],
      },
      { page: "Tag Manager", actions: ["view", "add", "edit", "delete"] },
      { page: "Task Sheet", actions: ["view", "add", "edit", "delete"] },
      { page: "Team on Case", actions: ["view", "add"] },
      { page: "Treatment", actions: ["view", "add", "edit"] },
    ],
  },
];

// ─── Functions Permission ───────────────────────────────────────────────────

export const FUNCTIONS_PERMISSIONS = [
  "Induct Clients",
  "Mistaken Screening",
  "Reject Clients",
  "Transfer to Recovery Management",
  "Acknowledge Goals",
  "Allow Agency Providers to see another Agency Provider",
  "Allow Agency/Provider users to see all participants",
  "Allow the agency to see participant post level of care",
  "Customize the system setting dropdown",
  "Manage Participant Images",
  "Promote",
  "Receive Email Notifications",
  "Receive Platform Alert Notification",
  "Receive Text Notifications",
  "Reset DIMS App",
  "Staff Attendance",
  "Staff Calendar – Visible",
  "Waive Payments",
] as const;
