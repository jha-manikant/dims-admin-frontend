import { Column } from "./types";

export const getParticipantName = <T extends Record<string, unknown>>(
  row: T
): string => {
  if (typeof row.firstName === "string" || typeof row.lastName === "string") {
    return (
      `${(row.firstName as string) || ""} ${
        (row.lastName as string) || ""
      }`.trim() || "Unknown"
    );
  }
  if (typeof row.participantName === "string") return row.participantName;
  if (typeof row.name === "string") return row.name;
  if (typeof row.fullName === "string") return row.fullName;
  return "Unknown";
};

export const getColumnHeaderName = <T extends Record<string, unknown>>(
  column: Column<T>
): string => {
  if (typeof column.header === "string") {
    return column.header;
  }
  return column.key;
};
