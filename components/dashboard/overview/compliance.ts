// Pure rules behind the dashboard's watch lists: which vehicles are due for
// inspection and which stock lines need a look. Dates are plain `YYYY-MM-DD`
// strings and all arithmetic is done on UTC day numbers, so the result never
// depends on the browser's timezone.

import type { Vehicle } from "@/src/types/vehicle"
import type { InventoryItem } from "@/src/types/inventory"

/** Inspections are assumed to fall due a year after the last one. */
export const INSPECTION_INTERVAL_MONTHS = 12
/** Flag an inspection this many days before it falls due. */
export const DUE_SOON_DAYS = 30
/** A stock line at or below this quantity (but above zero) is running low. */
export const LOW_STOCK_THRESHOLD = 2

const DAY_MS = 86_400_000
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"]

function parseDay(iso: string): { y: number; m: number; d: number } | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(iso)
  if (!match) return null
  return { y: Number(match[1]), m: Number(match[2]), d: Number(match[3]) }
}

/** Days from `fromIso` to `toIso` (negative when `toIso` is earlier). */
export function daysBetween(fromIso: string, toIso: string): number | null {
  const a = parseDay(fromIso)
  const b = parseDay(toIso)
  if (!a || !b) return null
  return Math.round((Date.UTC(b.y, b.m - 1, b.d) - Date.UTC(a.y, a.m - 1, a.d)) / DAY_MS)
}

/** `YYYY-MM-DD` plus whole months, clamped to the end of shorter months. */
export function addMonths(iso: string, months: number): string | null {
  const p = parseDay(iso)
  if (!p) return null
  const target = new Date(Date.UTC(p.y, p.m - 1 + months, 1))
  const lastDay = new Date(Date.UTC(target.getUTCFullYear(), target.getUTCMonth() + 1, 0)).getUTCDate()
  target.setUTCDate(Math.min(p.d, lastDay))
  return target.toISOString().slice(0, 10)
}

/** "2026-09-14" → "14 Sep 2026", with no timezone shift. */
export function formatDay(iso: string | null | undefined): string {
  const p = iso ? parseDay(iso) : null
  if (!p) return "—"
  return `${p.d} ${MONTHS[p.m - 1]} ${p.y}`
}

export type InspectionState = "overdue" | "due-soon" | "unrecorded" | "current"

export interface InspectionStatus {
  state: InspectionState
  /** When the next inspection falls due, if a last one is recorded. */
  dueDate: string | null
  /** Days until due (negative once overdue). */
  daysUntil: number | null
}

/** Where an asset stands against its yearly inspection, as of `todayIso`. */
export function inspectionStatus(lastInspection: string | null, todayIso: string): InspectionStatus {
  if (!lastInspection) return { state: "unrecorded", dueDate: null, daysUntil: null }
  const dueDate = addMonths(lastInspection, INSPECTION_INTERVAL_MONTHS)
  const daysUntil = dueDate ? daysBetween(todayIso, dueDate) : null
  if (daysUntil === null) return { state: "unrecorded", dueDate: null, daysUntil: null }
  const state: InspectionState = daysUntil < 0 ? "overdue" : daysUntil <= DUE_SOON_DAYS ? "due-soon" : "current"
  return { state, dueDate, daysUntil }
}

/** "12 days overdue", "Due today", "Due in 9 days", "No inspection on record". */
export function describeInspection(status: InspectionStatus): string {
  const { state, daysUntil } = status
  if (state === "unrecorded" || daysUntil === null) return "No inspection on record"
  if (daysUntil < 0) {
    const n = -daysUntil
    return `${n} ${n === 1 ? "day" : "days"} overdue`
  }
  if (daysUntil === 0) return "Due today"
  return `Due in ${daysUntil} ${daysUntil === 1 ? "day" : "days"}`
}

export interface FleetWatch {
  vehicle: Vehicle
  status: InspectionStatus
}

export interface FleetSummary {
  counts: Record<InspectionState, number>
  /** Vehicles needing action, most urgent first. */
  attention: FleetWatch[]
}

const STATE_RANK: Record<InspectionState, number> = { overdue: 0, "due-soon": 1, unrecorded: 2, current: 3 }

export function summariseFleet(vehicles: Vehicle[], todayIso: string): FleetSummary {
  const counts: Record<InspectionState, number> = { overdue: 0, "due-soon": 0, unrecorded: 0, current: 0 }
  const attention: FleetWatch[] = []
  for (const vehicle of vehicles) {
    const status = inspectionStatus(vehicle.last_inspection_date, todayIso)
    counts[status.state] += 1
    if (status.state !== "current") attention.push({ vehicle, status })
  }
  attention.sort(
    (a, b) =>
      STATE_RANK[a.status.state] - STATE_RANK[b.status.state] ||
      (a.status.daysUntil ?? 0) - (b.status.daysUntil ?? 0)
  )
  return { counts, attention }
}

export type StockIssue = "out" | "inspection" | "low"

export interface StockWatch {
  item: InventoryItem
  issue: StockIssue
  /** Inspection status, for items whose inspection is overdue. */
  inspection?: InspectionStatus
}

export interface StockSummary {
  counts: Record<StockIssue, number>
  /** Items needing action, most urgent first. One entry per item. */
  attention: StockWatch[]
}

const ISSUE_RANK: Record<StockIssue, number> = { out: 0, inspection: 1, low: 2 }

/**
 * Stock lines that are empty, nearly empty, or past their inspection. Items
 * with no inspection date are not flagged for it: plenty of stock (uniforms,
 * consumables) is never inspected.
 */
export function summariseStock(items: InventoryItem[], todayIso: string): StockSummary {
  const counts: Record<StockIssue, number> = { out: 0, inspection: 0, low: 0 }
  const attention: StockWatch[] = []
  for (const item of items) {
    const inspection = item.last_inspection_date
      ? inspectionStatus(item.last_inspection_date, todayIso)
      : undefined
    const overdue = inspection?.state === "overdue"
    if (overdue) counts.inspection += 1
    if (item.quantity === 0) counts.out += 1
    else if (item.quantity <= LOW_STOCK_THRESHOLD) counts.low += 1

    const issue: StockIssue | null =
      item.quantity === 0 ? "out" : overdue ? "inspection" : item.quantity <= LOW_STOCK_THRESHOLD ? "low" : null
    if (issue) attention.push({ item, issue, inspection: overdue ? inspection : undefined })
  }
  attention.sort((a, b) => ISSUE_RANK[a.issue] - ISSUE_RANK[b.issue] || a.item.quantity - b.item.quantity)
  return { counts, attention }
}
