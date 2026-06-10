/** Shared formatting helpers for the admin screens. */

export function formatDateTime(value: string | null | undefined): string {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function fullName(
  firstName: string | null | undefined,
  lastName: string | null | undefined
): string {
  const name = [firstName, lastName].filter(Boolean).join(" ").trim();
  return name || "—";
}
