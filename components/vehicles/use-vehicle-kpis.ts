"use client"

import { BanknoteIcon, CalendarClockIcon, ClipboardXIcon, TruckIcon } from "lucide-react"

import { summariseFleet } from "@/components/dashboard/overview/compliance"
import { useSingaporeToday } from "@/components/dashboard/overview/use-singapore-today"
import { SCAN_PAGE_SIZE } from "@/components/dashboard/use-watch-scans"
import type { Kpi } from "@/components/module-kit/kpi-row"
import { kpiValue, plural } from "@/components/module-kit/kpi-value"
import { useVehicles } from "@/src/hooks/use-vehicles"
import { useCurrency } from "@/src/hooks/use-currency"
import { formatMoney } from "@/src/lib/format"
import { sumDecimalStrings } from "@/src/lib/petty-cash/format"

/** Same keys as the sidebar's counts and watch scan, so the cache is shared. */
const TOTAL_ONLY = { page: 1, page_size: 1 } as const
const ACTIVE_SCAN = { page: 1, page_size: SCAN_PAGE_SIZE, active_only: true } as const

/**
 * Headline figures for the vehicles page, for the branch the list shows:
 * fleet size, inspections overdue, monthly installment outgo and unrecorded
 * inspections (the last three over the active fleet).
 */
export function useVehicleKpis(branchId: string | undefined): Kpi[] {
  const today = useSingaporeToday()
  const all = useVehicles({ ...TOTAL_ONLY, branch_id: branchId })
  const active = useVehicles({ ...ACTIVE_SCAN, branch_id: branchId })

  const items = active.data?.items ?? []
  const fleet = today ? summariseFleet(items, today.iso) : undefined
  const overdue = fleet?.counts.overdue ?? 0
  const onLoan = items.filter((vehicle) => Number(vehicle.loan_remaining ?? 0) > 0)
  const { sharedCurrency } = useCurrency()
  const currency = sharedCurrency(onLoan.map((vehicle) => vehicle.branch_id))

  return [
    {
      label: "Fleet",
      icon: TruckIcon,
      value: kpiValue(all, (data) => data.total),
      caption: active.data && `${active.data.total} active`,
      tone: "ok",
    },
    {
      label: "Inspections overdue",
      icon: CalendarClockIcon,
      value: fleet ? kpiValue(active, () => overdue) : null,
      caption: fleet && `${fleet.counts["due-soon"]} due within 30 days`,
      tone: overdue > 0 ? "alarm" : "ok",
    },
    {
      label: "Monthly installments",
      icon: BanknoteIcon,
      value: kpiValue(active, () => formatMoney(sumDecimalStrings(onLoan.map((v) => v.monthly_installment)), currency)),
      caption: active.data && `${plural(onLoan.length, "vehicle")} with a loan`,
    },
    {
      label: "No inspection logged",
      icon: ClipboardXIcon,
      value: fleet ? kpiValue(active, () => fleet.counts.unrecorded) : null,
      caption: "Active vehicles",
      tone: fleet?.counts.unrecorded ? "caution" : undefined,
    },
  ]
}
