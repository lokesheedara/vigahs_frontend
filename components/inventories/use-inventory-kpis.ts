"use client"

import { BoxesIcon, CalendarClockIcon, PackageMinusIcon, PackageXIcon } from "lucide-react"

import { LOW_STOCK_THRESHOLD, summariseStock } from "@/components/dashboard/overview/compliance"
import { useSingaporeToday } from "@/components/dashboard/overview/use-singapore-today"
import { SCAN_PAGE_SIZE } from "@/components/dashboard/use-watch-scans"
import type { Kpi } from "@/components/module-kit/kpi-row"
import { kpiValue } from "@/components/module-kit/kpi-value"
import { useInventoryItems } from "@/src/hooks/use-inventories"

/** Same keys as the sidebar's counts and watch scan, so the cache is shared. */
const TOTAL_ONLY = { page: 1, page_size: 1 } as const
const ACTIVE_SCAN = { page: 1, page_size: SCAN_PAGE_SIZE, active_only: true } as const

/**
 * Headline figures for the inventory page, for the branch the list shows:
 * stock lines, and out-of-stock, low and overdue-inspection counts over the
 * active stock.
 */
export function useInventoryKpis(branchId: string | undefined): Kpi[] {
  const today = useSingaporeToday()
  const all = useInventoryItems({ ...TOTAL_ONLY, branch_id: branchId })
  const active = useInventoryItems({ ...ACTIVE_SCAN, branch_id: branchId })

  const stock = today ? summariseStock(active.data?.items ?? [], today.iso) : undefined
  const counts = stock?.counts
  const count = (pick: (c: NonNullable<typeof counts>) => number) =>
    counts ? kpiValue(active, () => pick(counts)) : null

  return [
    {
      label: "Stock lines",
      icon: BoxesIcon,
      value: kpiValue(all, (data) => data.total),
      caption: active.data && `${active.data.total} active`,
      tone: "ok",
    },
    {
      label: "Out of stock",
      icon: PackageXIcon,
      value: count((c) => c.out),
      caption: "Quantity at zero",
      tone: counts?.out ? "alarm" : "ok",
    },
    {
      label: "Running low",
      icon: PackageMinusIcon,
      value: count((c) => c.low),
      caption: `${LOW_STOCK_THRESHOLD} or fewer left`,
      tone: counts?.low ? "caution" : undefined,
    },
    {
      label: "Inspection overdue",
      icon: CalendarClockIcon,
      value: count((c) => c.inspection),
      caption: "Inspected items",
      tone: counts?.inspection ? "alarm" : undefined,
    },
  ]
}
