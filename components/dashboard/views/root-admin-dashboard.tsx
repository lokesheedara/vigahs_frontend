"use client"

import { PageStagger } from "@/components/shared/page-stagger"
import { useAdmins } from "@/src/hooks/use-admins"
import { useAuth } from "@/src/hooks/use-auth"
import { useBranches } from "@/src/hooks/use-branches"
import { useEmployees } from "@/src/hooks/use-employees"
import { useCurrency } from "@/src/hooks/use-currency"
import { formatMoney } from "@/src/lib/format"
import { ActivityPanel } from "@/components/dashboard/overview/activity-panel"
import { BridgeHero } from "@/components/dashboard/overview/bridge-hero"
import { CashPanel } from "@/components/dashboard/overview/cash-panel"
import { FleetPanel } from "@/components/dashboard/overview/fleet-panel"
import { AdminsPanel } from "@/components/dashboard/overview/people-panels"
import { buildBranchBoard } from "@/components/dashboard/overview/branch-board"
import { BranchBoardPanel } from "@/components/dashboard/overview/branch-board-panel"
import { QuickActions } from "@/components/dashboard/overview/quick-actions"
import { StockPanel } from "@/components/dashboard/overview/stock-panel"
import {
  attentionDetail,
  cashFigure,
  formatHeroMoney,
  useOverviewData,
} from "@/components/dashboard/overview/use-overview-data"

/** The scan saw only its first page of a longer list. */
function isPartial(page: { total: number; items: unknown[] } | undefined): boolean {
  return page !== undefined && page.total > page.items.length
}

/** Organisation-wide overview for ROOT_ADMIN: every branch, admin and asset. */
export function RootAdminDashboard() {
  const { user } = useAuth()
  const data = useOverviewData()
  const { scopeCurrency } = useCurrency()
  const branchesQuery = useBranches()
  const adminsQuery = useAdmins()
  const employeesQuery = useEmployees()
  const { counts, activeEmployees, activeBranches, cash } = data.modules
  const onHand = cashFigure(cash)

  const names = new Map((branchesQuery.data ?? []).map((b) => [b.id, b.name]))
  const branchName = (id: string) => names.get(id)
  const branchCount = branchesQuery.data?.length

  const vehicles = data.vehicles.data
  const inventory = data.inventory.data
  const board = buildBranchBoard({
    branches: branchesQuery.data ?? [],
    employees: employeesQuery.data,
    vehicles: vehicles?.items,
    inventory: inventory?.items,
    balances: data.balances.data,
    todayIso: data.today?.iso,
  })
  const partialScan = isPartial(vehicles) || isPartial(inventory)

  return (
    <PageStagger className="space-y-4 lg:space-y-5">
      <BridgeHero
        name={user?.full_name ?? ""}
        today={data.today}
        scope={
          branchCount
            ? `Across all ${branchCount} ${branchCount === 1 ? "branch" : "branches"}: fleet, stock, cash and the people running them.`
            : "Across the organisation: fleet, stock, cash and the people running them."
        }
        watch={data.watch}
        figures={[
          {
            label: "Active branches",
            value: activeBranches,
            detail: branchCount !== undefined ? `of ${branchCount} in total` : undefined,
            href: "/branches",
          },
          {
            label: "Active staff",
            value: activeEmployees,
            detail: typeof counts.admins === "number" ? `with ${counts.admins} branch admins` : undefined,
            href: "/employees",
          },
          {
            label: "Vehicles",
            value: counts.vehicles,
            detail: attentionDetail(data.fleetAttention, "Inspections in date"),
            href: "/vehicles",
          },
          {
            label: "Cash on hand",
            value: onHand,
            format: (value: number) => formatHeroMoney(value, scopeCurrency),
            srLabel: cash.onHand ? formatMoney(cash.onHand, scopeCurrency) : undefined,
            detail: cash.onHand ? `${formatMoney(cash.onHand, scopeCurrency)} in all` : undefined,
            href: "/petty-cash",
          },
        ]}
      />

      <BranchBoardPanel query={branchesQuery} rows={board} partial={partialScan} />

      <div id="watch-list" className="grid scroll-mt-24 grid-cols-1 gap-4 lg:grid-cols-12 lg:gap-5">
        <FleetPanel query={data.vehicles} todayIso={data.today?.iso ?? null} className="lg:col-span-7" />
        <QuickActions root className="lg:col-span-5" />
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12 lg:gap-5">
        <CashPanel query={data.balances} branchName={branchName} className="lg:col-span-5" />
        <StockPanel query={data.inventory} todayIso={data.today?.iso ?? null} className="lg:col-span-7" />
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12 lg:gap-5">
        <ActivityPanel
          cash={data.cashEntries}
          invoices={data.invoices}
          branchName={branchName}
          className="lg:col-span-7"
        />
        <AdminsPanel query={adminsQuery} branchName={branchName} className="lg:col-span-5" />
      </div>
    </PageStagger>
  )
}
