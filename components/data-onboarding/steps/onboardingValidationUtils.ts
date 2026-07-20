import { OnboardingUploadedFile } from "@/components/data-onboarding/dataOnboardingUtils";

export interface TemplateColumnDef {
  name: string;
  /** Expected data type, compared against the uploaded column's inferred type. */
  dataType: "String" | "Date" | "Number";
}

export interface TemplateFileDef {
  /** Exact file name the template expects, e.g. "participants.csv". */
  fileName: string;
  columns: TemplateColumnDef[];
}

export interface OnboardingTemplate {
  id: string;
  name: string;
  files: TemplateFileDef[];
}

export interface OnboardingEntity {
  id: string;
  name: string;
}

// ─── Error model ─────────────────────────────────────────────────────────────

export type ValidationErrorType =
  | "template_file_missing"
  | "additional_file_uploaded"
  | "column_mismatch";

export type ValidationErrorStatus = "open" | "needs_review" | "overridden";

export interface ValidationError {
  id: string;
  type: ValidationErrorType;
  fileName: string;
  expectedValue: string;
  uploadedValue: string;
  description: string;
  status: ValidationErrorStatus;
  overrideReason?: string;
  overriddenBy?: string;
  overriddenAt?: string;
}

export interface ValidationSummary {
  filesMatched: number;
  templateFilesMissing: number;
  additionalFilesUploaded: number;
  columnMismatches: number;
}

export interface ValidationResult {
  errors: ValidationError[];
  summary: ValidationSummary;
}

export const VALIDATION_ERROR_TYPE_LABELS: Record<ValidationErrorType, string> =
  {
    template_file_missing: "Template File Missing",
    additional_file_uploaded: "Additional File Uploaded",
    column_mismatch: "Column Mismatch",
  };

// ─── Validation engine ───────────────────────────────────────────────────────

/** Case/extension-insensitive key so `Cases.CSV` matches `cases.csv`. */
const normalizeFileName = (name: string) => name.trim().toLowerCase();

function inferColumnType(columnName: string): TemplateColumnDef["dataType"] {
  const lower = columnName.toLowerCase();
  if (/(^|_)(date|dob|dt)($|_)/.test(lower) || lower.endsWith("date")) {
    return "Date";
  }
  if (/(^|_)(count|number|num|qty|amount|age|id)($|_)/.test(lower)) {
    return "Number";
  }
  return "String";
}

export function validateUpload(
  template: OnboardingTemplate,
  uploadedFiles: OnboardingUploadedFile[]
): ValidationResult {
  const errors: ValidationError[] = [];

  const uploadedByName = new Map(
    uploadedFiles.map((file) => [normalizeFileName(file.name), file])
  );
  const templateByName = new Map(
    template.files.map((file) => [normalizeFileName(file.fileName), file])
  );

  let filesMatched = 0;
  let templateFilesMissing = 0;
  let additionalFilesUploaded = 0;
  let columnMismatches = 0;

  // Rule: no required template file is missing.
  for (const templateFile of template.files) {
    const uploaded = uploadedByName.get(normalizeFileName(templateFile.fileName));
    if (!uploaded) {
      templateFilesMissing += 1;
      errors.push({
        id: `missing-${templateFile.fileName}`,
        type: "template_file_missing",
        fileName: templateFile.fileName,
        expectedValue: "Required",
        uploadedValue: "Not uploaded",
        description: "This template file is missing from the upload.",
        status: "open",
      });
      continue;
    }

    filesMatched += 1;

    // Rule: columns in uploaded files match the expected columns.
    const uploadedColumns = uploaded.columns;
    const uploadedLower = new Map(
      uploadedColumns.map((column) => [column.toLowerCase(), column])
    );

    for (const templateColumn of templateFile.columns) {
      const exact = uploadedColumns.find(
        (column) => column === templateColumn.name
      );
      if (exact) {
        const uploadedType = inferColumnType(exact);
        if (uploadedType !== templateColumn.dataType) {
          columnMismatches += 1;
          errors.push({
            id: `type-${templateFile.fileName}-${templateColumn.name}`,
            type: "column_mismatch",
            fileName: templateFile.fileName,
            expectedValue: `${templateColumn.name} (${templateColumn.dataType})`,
            uploadedValue: `${exact} (${uploadedType})`,
            description: "Data type does not match the template.",
            status: "open",
          });
        }
        continue;
      }

      // Same column spelled differently (e.g. camelCase vs snake_case).
      const caseOnlyMatch = uploadedLower.get(templateColumn.name.toLowerCase());
      const looseMatch =
        caseOnlyMatch ??
        uploadedColumns.find(
          (column) =>
            column.replace(/[_\s]/g, "").toLowerCase() ===
            templateColumn.name.replace(/[_\s]/g, "").toLowerCase()
        );

      columnMismatches += 1;
      errors.push({
        id: `column-${templateFile.fileName}-${templateColumn.name}`,
        type: "column_mismatch",
        fileName: templateFile.fileName,
        expectedValue: `${templateColumn.name} (${templateColumn.dataType})`,
        uploadedValue: looseMatch
          ? `${looseMatch} (${inferColumnType(looseMatch)})`
          : "Not found",
        description: looseMatch
          ? "Column name does not match the template."
          : "This column is missing from the uploaded file.",
        status: "open",
      });
    }
  }

  // Rule: no extra file is uploaded outside the template.
  for (const uploaded of uploadedFiles) {
    if (templateByName.has(normalizeFileName(uploaded.name))) continue;
    additionalFilesUploaded += 1;
    errors.push({
      id: `extra-${uploaded.name}`,
      type: "additional_file_uploaded",
      fileName: uploaded.name,
      expectedValue: "Not Expected",
      uploadedValue: "Uploaded",
      description: "This file is not part of the selected template.",
      status: "needs_review",
    });
  }

  return {
    errors,
    summary: {
      filesMatched,
      templateFilesMissing,
      additionalFilesUploaded,
      columnMismatches,
    },
  };
}

export function hasBlockingErrors(errors: ValidationError[]): boolean {
  return errors.some((error) => error.status !== "overridden");
}

// ─── Fixtures ────────────────────────────────────────────────────────────────

export const ONBOARDING_ENTITIES: OnboardingEntity[] = [
  { id: "participants", name: "Participants" },
  { id: "cases", name: "Cases" },
  { id: "supervision", name: "Supervision" },
  { id: "lab-results", name: "Lab Results" },
];

export const ONBOARDING_TEMPLATES: OnboardingTemplate[] = [
  {
    id: "tc-participant",
    name: "TC - Participant Import Template",
    files: [
      {
        fileName: "participants.csv",
        columns: [
          { name: "first_name", dataType: "String" },
          { name: "last_name", dataType: "String" },
          { name: "dob", dataType: "Date" },
          { name: "gender", dataType: "String" },
        ],
      },
      {
        fileName: "DUI - Case Import Template.csv",
        columns: [
          { name: "case_number", dataType: "String" },
          { name: "charge", dataType: "String" },
        ],
      },
    ],
  },
  {
    id: "dui-case",
    name: "DUI - Case Import Template",
    files: [
      {
        fileName: "cases.xlsx",
        columns: [
          { name: "case_number", dataType: "String" },
          { name: "docket_number", dataType: "String" },
          { name: "arrest_date", dataType: "Date" },
          { name: "disposition", dataType: "String" },
        ],
      },
    ],
  },
  {
    id: "probation-supervision",
    name: "Probation - Supervision Template",
    files: [
      {
        fileName: "Probation - Supervision Template.csv",
        columns: [
          { name: "supervisor_name", dataType: "String" },
          { name: "start_date", dataType: "Date" },
          { name: "end_date", dataType: "Date" },
        ],
      },
    ],
  },
  {
    id: "lims-lab-results",
    name: "LIMS - Lab Results Template",
    files: [
      {
        fileName: "Lab Results Template.csv",
        columns: [
          { name: "test_result", dataType: "String" },
          { name: "result_date", dataType: "Date" },
          { name: "lab_name", dataType: "String" },
        ],
      },
    ],
  },
];
