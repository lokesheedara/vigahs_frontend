// lib/format.ts
//
// Small, dependency-free formatting helpers shared across the dashboard.

import { currencySymbol, DEFAULT_CURRENCY } from "@/src/lib/currency";

/** Format an ISO date/date-time string as e.g. "5 Aug 2026". */
export function formatDate(value: string | null | undefined): string {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleDateString(undefined, {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

/** Format an ISO date-time as e.g. "5 Aug 2026, 14:30". */
export function formatDateTime(value: string | null | undefined): string {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleString(undefined, {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

/** Relative time like "3 days ago" / "in 2 hours"; falls back to a date. */
export function formatRelative(value: string | null | undefined): string {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  const diffMs = date.getTime() - Date.now();
  const diffMin = Math.round(diffMs / 60000);
  const rtf = new Intl.RelativeTimeFormat(undefined, { numeric: "auto" });
  const abs = Math.abs(diffMin);
  if (abs < 60) return rtf.format(diffMin, "minute");
  const diffHr = Math.round(diffMin / 60);
  if (Math.abs(diffHr) < 24) return rtf.format(diffHr, "hour");
  const diffDay = Math.round(diffHr / 24);
  if (Math.abs(diffDay) < 30) return rtf.format(diffDay, "day");
  return formatDate(value);
}

/**
 * Format with a currency formatter, putting the currency's own symbol (e.g.
 * "S$", "RM") in place of the one `Intl` picks, which is a bare "$" for SGD.
 * Accepts the API's decimal strings as-is.
 */
export function formatWithSymbol(
  formatter: Intl.NumberFormat,
  value: number | string,
  currency: string,
): string {
  const symbol = currencySymbol(currency);
  return (
    formatter
      .formatToParts(value as unknown as number)
      // `Intl` spaces some codes ("MYR 1.00"); the symbol carries its own spacing.
      .map((part) =>
        part.type === "currency" ? symbol : part.type === "literal" && !part.value.trim() ? "" : part.value,
      )
      .join("")
  );
}

const moneyFormatters = new Map<string, Intl.NumberFormat>();

function moneyFormatter(currency: string): Intl.NumberFormat {
  let formatter = moneyFormatters.get(currency);
  if (!formatter) {
    formatter = new Intl.NumberFormat("en-SG", {
      style: "currency",
      currency,
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });
    moneyFormatters.set(currency, formatter);
  }
  return formatter;
}

const plainAmount = new Intl.NumberFormat("en-SG", {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

/**
 * Format a money amount for display, e.g. "4500.50" -> "S$4,500.50".
 *
 * `currency` is the ISO code of the branch the amount belongs to (SGD when
 * omitted). Pass `null` for a sum across branches with different currencies:
 * the number is shown without a symbol rather than with a wrong one.
 *
 * Every money field in this API is a server-side Decimal and therefore arrives
 * as a *string*. It is handed to `Intl.NumberFormat` as-is: the formatter accepts
 * decimal strings and formats them exactly, with no float rounding in between.
 * Never parse the value into state that is later sent back to the API.
 */
export function formatMoney(
  value: string | null | undefined,
  currency: string | null = DEFAULT_CURRENCY,
): string {
  if (value === null || value === undefined || value.trim() === "") return "—";
  try {
    if (currency === null) return plainAmount.format(value as unknown as number);
    return formatWithSymbol(moneyFormatter(currency), value, currency);
  } catch {
    // Anything the formatter rejects is shown verbatim rather than swallowed.
    return value;
  }
}

/**
 * Format a vehicle/inventory EMI instalment. Kept as its own name because that
 * is what the field means at the call sites; the formatting is plain money.
 */
export function formatEmiAmount(
  value: string | null | undefined,
  currency: string | null = DEFAULT_CURRENCY,
): string {
  return formatMoney(value, currency);
}

/** "Honda Activa", or a single value, or "—" when both are missing. */
export function formatMakeModel(
  make: string | null | undefined,
  model: string | null | undefined
): string {
  const parts = [make, model].filter((part): part is string => Boolean(part && part.trim()));
  return parts.length > 0 ? parts.join(" ") : "—";
}

/**
 * Build an `id` -> `name` lookup for a shared type list (vehicle types,
 * inventory types, ...). Records only carry the type's id, so the types list is
 * what resolves it for display.
 */
export function typeNameLookup(
  types: { id: string; name: string }[] | undefined
): (id: string) => string {
  const byId = new Map((types ?? []).map((type) => [type.id, type.name]));
  return (id: string) => byId.get(id) ?? "—";
}

/** Build initials (max 2 chars) from a full name. */
export function initials(name: string | null | undefined): string {
  if (!name) return "?";
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "?";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

/** Today's date as `YYYY-MM-DD` in local time (for date input defaults). */
export function todayISO(): string {
  const now = new Date();
  const tzOffset = now.getTimezoneOffset() * 60000;
  return new Date(now.getTime() - tzOffset).toISOString().slice(0, 10);
}

/** Inclusive whole-day count between two `YYYY-MM-DD` strings (min 0). */
export function dayCount(start: string, end: string): number {
  const s = new Date(start);
  const e = new Date(end);
  if (Number.isNaN(s.getTime()) || Number.isNaN(e.getTime())) return 0;
  const diff = Math.floor((e.getTime() - s.getTime()) / 86400000) + 1;
  return diff > 0 ? diff : 0;
}
