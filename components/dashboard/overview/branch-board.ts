// Pure per-branch roll-up behind the root dashboard's branch board.

import type { Branch, Employee } from "@/src/types/domain"
import type { InventoryItem } from "@/src/types/inventory"
import type { PettyCashBalance } from "@/src/types/petty-cash"
import type { Vehicle } from "@/src/types/vehicle"
import { summariseFleet, summariseStock } from "./compliance"

export type BoardTone = "ok" | "bronze" | "alarm"

export interface BranchBoardRow {
  branch: Branch
  /** Active staff; undefined while unknown. */
  staff?: number
  /** Active vehicles in the scan. */
  vehicles?: number
  /** Petty cash float as an exact decimal string ("0" for a branch with no entries). */
  cash?: string
  /** Vehicles overdue, due soon or never inspected. */
  fleetDue?: number
  /** Stock lines out, low or past inspection. */
  stockIssues?: number
  /** Overall state of the branch's watch list, once fleet and stock are known. */
  tone?: BoardTone
}

export interface BranchBoardInput {
  branches: Branch[]
  employees?: Employee[]
  vehicles?: Vehicle[]
  inventory?: InventoryItem[]
  balances?: PettyCashBalance[]
  /** Singapore today; attention needs it. */
  todayIso?: string
}

function groupBy<T>(list: T[] | undefined, key: (item: T) => string): Map<string, T[]> | undefined {
  if (!list) return undefined
  const map = new Map<string, T[]>()
  for (const item of list) {
    const k = key(item)
    const bucket = map.get(k)
    if (bucket) bucket.push(item)
    else map.set(k, [item])
  }
  return map
}

function toneFor(overdue: number, out: number, attention: number): BoardTone {
  if (overdue > 0 || out > 0) return "alarm"
  return attention > 0 ? "bronze" : "ok"
}

interface BranchWatch {
  fleetDue?: number
  stockIssues?: number
  tone?: BoardTone
}

function watchFor(vehicles: Vehicle[] | undefined, inventory: InventoryItem[] | undefined, todayIso: string | undefined): BranchWatch {
  if (!todayIso) return {}
  const fleet = vehicles ? summariseFleet(vehicles, todayIso) : undefined
  const stock = inventory ? summariseStock(inventory, todayIso) : undefined
  const watch: BranchWatch = { fleetDue: fleet?.attention.length, stockIssues: stock?.attention.length }
  if (fleet && stock) {
    watch.tone = toneFor(fleet.counts.overdue, stock.counts.out, fleet.attention.length + stock.attention.length)
  }
  return watch
}

const TONE_RANK: Record<BoardTone, number> = { alarm: 0, bronze: 1, ok: 2 }

/**
 * One row per branch: active branches first, then those needing the most
 * attention, then by name. Each figure stays undefined until its source loads.
 */
export function buildBranchBoard(input: BranchBoardInput): BranchBoardRow[] {
  const staffBy = groupBy(input.employees?.filter((e) => e.is_active), (e) => e.branch_id)
  const vehiclesBy = groupBy(input.vehicles, (v) => v.branch_id)
  const stockBy = groupBy(input.inventory, (i) => i.branch_id)
  const cashBy = input.balances ? new Map(input.balances.map((b) => [b.branch_id, b.balance])) : undefined

  const rows = input.branches.map((branch): BranchBoardRow => {
    const vehicles = vehiclesBy && (vehiclesBy.get(branch.id) ?? [])
    const inventory = stockBy && (stockBy.get(branch.id) ?? [])
    return {
      branch,
      staff: staffBy && (staffBy.get(branch.id)?.length ?? 0),
      vehicles: vehicles?.length,
      cash: cashBy && (cashBy.get(branch.id) ?? "0"),
      ...watchFor(vehicles, inventory, input.todayIso),
    }
  })

  return rows.sort(
    (a, b) =>
      Number(b.branch.is_active) - Number(a.branch.is_active) ||
      TONE_RANK[a.tone ?? "ok"] - TONE_RANK[b.tone ?? "ok"] ||
      (b.fleetDue ?? 0) + (b.stockIssues ?? 0) - ((a.fleetDue ?? 0) + (a.stockIssues ?? 0)) ||
      a.branch.name.localeCompare(b.branch.name)
  )
}

/** "2 inspections due · 1 stock line", "All clear", or undefined while unknown. */
export function describeBranchWatch(row: Pick<BranchBoardRow, "fleetDue" | "stockIssues">): string | undefined {
  const { fleetDue, stockIssues } = row
  if (fleetDue === undefined || stockIssues === undefined) return undefined
  if (fleetDue + stockIssues === 0) return "Fleet and stock all clear"
  const parts: string[] = []
  if (fleetDue > 0) parts.push(`${fleetDue} ${fleetDue === 1 ? "inspection" : "inspections"} due`)
  if (stockIssues > 0) parts.push(`${stockIssues} stock ${stockIssues === 1 ? "line" : "lines"} low or out`)
  return parts.join(" · ")
}
