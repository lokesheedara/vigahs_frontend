/**
 * Document-expiry rules for the crew register. Pure and framework-free: every
 * function takes `today` explicitly so results are deterministic and testable.
 */

/** A document expiring within this many days (inclusive) counts as "expiring soon". */
export const EXPIRY_WARNING_DAYS = 60

const MS_PER_DAY = 86_400_000

export type ExpiryLevel = "expired" | "soon" | "ok"

export interface ExpiryStatus {
  level: ExpiryLevel
  /** Whole days from today to the expiry date; negative once expired. */
  days: number
}

const ISO_DATE = /^(\d{4})-(\d{2})-(\d{2})/

/** Parse `YYYY-MM-DD` as a *local* calendar date (no timezone drift), or null. */
export function parseISODate(value: string | null | undefined): Date | null {
  const match = value ? ISO_DATE.exec(value) : null
  if (!match) return null
  const [, year, month, day] = match
  const date = new Date(Number(year), Number(month) - 1, Number(day))
  return Number.isNaN(date.getTime()) ? null : date
}

function startOfDay(date: Date): number {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime()
}

/** Whole calendar days from `today` to the ISO `date`; null if unparseable. */
export function daysUntil(date: string | null | undefined, today: Date): number | null {
  const target = parseISODate(date)
  if (!target) return null
  return Math.round((startOfDay(target) - startOfDay(today)) / MS_PER_DAY)
}

function levelFor(days: number): ExpiryLevel {
  if (days < 0) return "expired"
  return days <= EXPIRY_WARNING_DAYS ? "soon" : "ok"
}

/** Expiry status for a date, or null when there is no (valid) date. */
export function getExpiryStatus(
  date: string | null | undefined,
  today: Date,
): ExpiryStatus | null {
  const days = daysUntil(date, today)
  return days === null ? null : { level: levelFor(days), days }
}

function plural(count: number, unit: string): string {
  return `${count} ${unit}${count === 1 ? "" : "s"}`
}

/** Human sentence for a tooltip: "Expires in 23 days", "Expired yesterday". */
export function describeExpiry({ days }: ExpiryStatus): string {
  if (days === 0) return "Expires today"
  if (days === 1) return "Expires tomorrow"
  if (days === -1) return "Expired yesterday"
  return days > 0 ? `Expires in ${plural(days, "day")}` : `Expired ${plural(-days, "day")} ago`
}

/** True for anything that needs attention: already expired or inside the warning window. */
export function needsAttention(status: ExpiryStatus | null): boolean {
  return status !== null && status.level !== "ok"
}

const dateFormatter = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "short",
  year: "numeric",
})

/** "28 May 2027" (the register's own style), or an em dash when empty. */
export function formatRegisterDate(value: string | null | undefined): string {
  const date = parseISODate(value)
  return date ? dateFormatter.format(date) : "—"
}
