"use client"

import { PageStagger } from "@/components/shared/page-stagger"
import { useAuth } from "@/src/hooks/use-auth"
import { useBranchControls } from "@/src/hooks/use-branch-controls"
import { useBranch } from "@/src/hooks/use-branches"
import { useEmployees } from "@/src/hooks/use-employees"
import { useCurrency } from "@/src/hooks/use-currency"
import { formatMoney } from "@/src/lib/format"
import { ActivityPanel } from "@/components/dashboard/overview/activity-panel"
import { BridgeHero } from "@/components/dashboard/overview/bridge-hero"
import { CashPanel } from "@/components/dashboard/overview/cash-panel"
import { FleetPanel } from "@/components/dashboard/overview/fleet-panel"
import { TeamPanel } from "@/components/dashboard/overview/people-panels"
import { QuickActions } from "@/components/dashboard/overview/quick-actions"
import { StockPanel } from "@/components/dashboard/overview/stock-panel"
import {
  attentionDetail,
  cashFigure,
  formatHeroMoney,
  useOverviewData,
} from "@/components/dashboard/overview/use-overview-data"

interface AdminDashboardProps {
  /** The branch this overview is for: a branch admin's own, or the one a root admin is viewing as. */
  branchId: string | undefined
}

/**
 * Branch overview: a branch ADMIN's home, and what a ROOT_ADMIN sees while
 * viewing as a branch. Every figure follows the console's branch scope.
 */
export function AdminDashboard({ branchId }: AdminDashboardProps) {
  const { user } = useAuth()
  const { scope, queryBranchId } = useBranchControls()
  const data = useOverviewData()
  const { scopeCurrency } = useCurrency()
  const employeesQuery = useEmployees({ branch_id: queryBranchId })
  const branchName = useBranch(branchId).data?.name
  const { counts, activeEmployees, cash } = data.modules
  const onHand = cashFigure(cash)

  const scopeLine = branchName
    ? `${branchName} at a glance: fleet, stock, cash and the team.`
    : "Your branch at a glance: fleet, stock, cash and the team."

  return (
    <PageStagger className="space-y-4 lg:space-y-5">
      <BridgeHero
        name={user?.full_name ?? ""}
        today={data.today}
        scope={scopeLine}
        branchLabel={branchName}
        watch={data.watch}
        figures={[
          {
            label: "Active staff",
            value: activeEmployees,
            detail: typeof counts.employees === "number" ? `${counts.employees} on the books` : undefined,
            href: "/employees",
          },
          {
            label: "Vehicles",
            value: counts.vehicles,
            detail: attentionDetail(data.fleetAttention, "Inspections in date"),
            href: "/vehicles",
          },
          {
            label: "Stock lines",
            value: counts.inventory,
            detail: attentionDetail(data.stockAttention, "All stocked and in date"),
            href: "/inventories",
          },
          {
            label: "Cash on hand",
            value: onHand,
            format: (value: number) => formatHeroMoney(value, scopeCurrency),
            srLabel: cash.onHand ? formatMoney(cash.onHand, scopeCurrency) : undefined,
            detail: cash.onHand ? formatMoney(cash.onHand, scopeCurrency) : undefined,
            href: "/petty-cash",
          },
        ]}
      />

      <div id="watch-list" className="grid scroll-mt-24 grid-cols-1 gap-4 lg:grid-cols-12 lg:gap-5">
        <FleetPanel query={data.vehicles} todayIso={data.today?.iso ?? null} className="lg:col-span-7" />
        <QuickActions className="lg:col-span-5" />
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12 lg:gap-5">
        <CashPanel query={data.balances} className="lg:col-span-5" />
        <StockPanel query={data.inventory} todayIso={data.today?.iso ?? null} className="lg:col-span-7" />
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12 lg:gap-5">
        <ActivityPanel cash={data.cashEntries} invoices={data.invoices} className="lg:col-span-7" />
        <TeamPanel query={employeesQuery} title={scope.isViewingAs ? "Branch team" : undefined} className="lg:col-span-5" />
      </div>
    </PageStagger>
  )
}
