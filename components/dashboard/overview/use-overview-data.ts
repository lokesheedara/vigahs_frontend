"use client"

import { useModuleCounts } from "@/components/dashboard/use-module-counts"
import { useWatchScans } from "@/components/dashboard/use-watch-scans"
import { useBranchControls } from "@/src/hooks/use-branch-controls"
import { useInvoices } from "@/src/hooks/use-invoices"
import { usePettyCashBalance, usePettyCashEntries } from "@/src/hooks/use-petty-cash"
import { formatSgd } from "@/src/lib/format"
import type { WatchState } from "./bridge-hero"

const RECENT = { page: 1, page_size: 7 } as const

/**
 * Everything the overview shows, shared by both views. Follows the console's
 * branch scope (see `useBranchControls`); the backend scopes each list to the
 * caller's branch for a branch ADMIN.
 */
export function useOverviewData() {
  const { queryBranchId: branch_id } = useBranchControls()
  const { today, vehicles, inventory, fleet, stock } = useWatchScans()
  const modules = useModuleCounts()
  const balances = usePettyCashBalance({ branch_id })
  const cashEntries = usePettyCashEntries({ ...RECENT, branch_id })
  const invoices = useInvoices({ ...RECENT, branch_id })

  const fleetAttention = fleet?.attention.length
  const stockAttention = stock?.attention.length

  let watch: WatchState
  if (vehicles.isError || inventory.isError) watch = { status: "unknown" }
  else if (fleetAttention === undefined || stockAttention === undefined) watch = { status: "loading" }
  else {
    const count = fleetAttention + stockAttention
    watch = count === 0 ? { status: "clear" } : { status: "attention", count }
  }

  return { today, modules, vehicles, inventory, balances, cashEntries, invoices, watch, fleetAttention, stockAttention }
}

const moneyShort = new Intl.NumberFormat("en-SG", { style: "currency", currency: "SGD", maximumFractionDigits: 0 })
const moneyCompact = new Intl.NumberFormat("en-SG", {
  style: "currency",
  currency: "SGD",
  notation: "compact",
  maximumFractionDigits: 1,
})

/** Hero-sized money: whole dollars, compacted (S$1.2M) once it gets long. */
export function formatHeroMoney(value: number): string {
  return formatSgd(Math.abs(value) >= 100_000 ? moneyCompact : moneyShort, value)
}

/** "3 need a look" / "All in date", or nothing while unknown. */
export function attentionDetail(count: number | undefined, clear: string): string | undefined {
  if (count === undefined) return undefined
  return count === 0 ? clear : `${count} need${count === 1 ? "s" : ""} a look`
}

/** The hero's cash figure: `null` while loading, `undefined` if it failed. */
export function cashFigure(cash: { isError: boolean; onHand?: string }): number | null | undefined {
  if (cash.isError) return undefined
  if (cash.onHand === undefined) return null
  return Number(cash.onHand)
}
