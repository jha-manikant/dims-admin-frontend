import { UploadedDataFile } from "@/components/data-transfer-template/dataTransferTemplateUtils";

export const MAX_DATA_FILE_SIZE_MB = 5;
export const DATA_FILE_ACCEPT = ".csv,.xlsx";

/** Maps a file name to its supported type, or `null` if unsupported. */
export function getDataFileType(name: string): UploadedDataFile["type"] | null {
  const ext = name.split(".").pop()?.toLowerCase();
  if (ext === "csv") return "CSV";
  if (ext === "xlsx") return "XLSX";
  return null;
}

/**
 * Reads the column headers (first row of the first sheet) from an uploaded
 * CSV or XLSX file. Parsing happens in-browser via SheetJS; the library is
 * dynamically imported so it only loads when a file is actually uploaded.
 */
export async function extractColumnHeaders(file: File): Promise<string[]> {
  const { read, utils } = await import("xlsx");
  const buffer = await file.arrayBuffer();
  const workbook = read(buffer, { type: "array" });
  const firstSheetName = workbook.SheetNames[0];
  if (!firstSheetName) return [];
  const sheet = workbook.Sheets[firstSheetName];
  const rows = utils.sheet_to_json<unknown[]>(sheet, {
    header: 1,
    blankrows: false,
  });
  const headerRow = rows[0] ?? [];
  return headerRow.map((h) => String(h ?? "").trim()).filter(Boolean);
}

/**
 * Validates raw files against the Step 2 rules: supported type, size limit and
 * no duplicate names (case-insensitive) within the template. Returns the files
 * that passed plus a human-readable message for each that failed.
 */
export function validateDataFiles(
  files: File[],
  existingNames: string[]
): { valid: File[]; errors: string[] } {
  const errors: string[] = [];
  const valid: File[] = [];
  const seen = new Set(existingNames.map((n) => n.toLowerCase()));

  for (const file of files) {
    const type = getDataFileType(file.name);
    if (!type) {
      errors.push(`"${file.name}": unsupported format. Only CSV and XLSX are allowed.`);
      continue;
    }
    if (file.size > MAX_DATA_FILE_SIZE_MB * 1024 * 1024) {
      errors.push(`"${file.name}": exceeds the ${MAX_DATA_FILE_SIZE_MB}MB size limit.`);
      continue;
    }
    if (seen.has(file.name.toLowerCase())) {
      errors.push(`"${file.name}": a file with this name is already added.`);
      continue;
    }
    seen.add(file.name.toLowerCase());
    valid.push(file);
  }

  return { valid, errors };
}

/** Builds the stored representation of a validated file (name, type, headers). */
export async function buildUploadedFile(file: File): Promise<UploadedDataFile> {
  const type = getDataFileType(file.name) ?? "CSV";
  const columns = await extractColumnHeaders(file);
  return {
    id: `${file.name}-${file.size}`,
    name: file.name,
    type,
    columns,
    uploadedOn: new Date().toISOString(),
  };
}

/** Pre-seeded files so the downstream steps have realistic data to map against. */
export const seedUploadedFiles: UploadedDataFile[] = [
  {
    id: "seed-participants",
    name: "participants.csv",
    type: "CSV",
    columns: [
      "first_name",
      "last_name",
      "dob",
      "gender",
      "race",
      "ethnicity",
      "phone",
      "email",
    ],
    uploadedOn: "2026-05-19T10:15:00",
  },
  {
    id: "seed-cases",
    name: "cases.xlsx",
    type: "XLSX",
    columns: [
      "case_number",
      "first_name",
      "last_name",
      "docket_number",
      "charge",
      "arrest_date",
      "disposition",
      "sentence_date",
      "supervision_start",
      "supervision_end",
      "officer",
    ],
    uploadedOn: "2026-05-19T10:16:00",
  },
];
