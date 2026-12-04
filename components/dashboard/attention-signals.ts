// Pure mapping from the compliance summaries to the small attention badges
// shown beside modules in the sidebar.

import type { FleetSummary, StockSummary } from "./overview/compliance"

export type AttentionTone = "alarm" | "bronze"

export interface AttentionSignal {
  count: number
  /** Alarm when something is already overdue or empty, bronze when coming up. */
  tone: AttentionTone
  /** Plain-language description for tooltips and screen readers. */
  label: string
}

function plural(count: number, one: string, many: string): string {
  return `${count} ${count === 1 ? one : many}`
}

/** Vehicles overdue, due soon or never inspected; nothing when all are in date. */
export function fleetSignal(summary: FleetSummary | undefined): AttentionSignal | undefined {
  const count = summary?.attention.length ?? 0
  if (!summary || count === 0) return undefined
  const overdue = summary.counts.overdue
  return {
    count,
    tone: overdue > 0 ? "alarm" : "bronze",
    label:
      overdue > 0
        ? `${plural(count, "vehicle needs", "vehicles need")} inspection, ${overdue} overdue`
        : `${plural(count, "vehicle needs", "vehicles need")} inspection soon`,
  }
}

/** Stock lines out, low, or past inspection; nothing when all are fine. */
export function stockSignal(summary: StockSummary | undefined): AttentionSignal | undefined {
  const count = summary?.attention.length ?? 0
  if (!summary || count === 0) return undefined
  const out = summary.counts.out
  return {
    count,
    tone: out > 0 ? "alarm" : "bronze",
    label:
      out > 0
        ? `${plural(count, "stock line needs", "stock lines need")} a look, ${out} out of stock`
        : `${plural(count, "stock line needs", "stock lines need")} a look`,
  }
}
