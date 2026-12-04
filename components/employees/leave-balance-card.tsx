"use client"

import { PencilIcon } from "lucide-react"

import { Button } from "@/components/ui/button"
import { GlassPanel } from "@/components/shared/glass-panel"
import { HatchedProgress } from "@/components/shared/meter"
import { QueryBody } from "@/components/module-kit/query-body"
import { useLeaveBalance } from "@/src/hooks/use-leaves"
import type { LeaveBalance } from "@/src/types/domain"

function BalanceFigure({ label, value }: Readonly<{ label: string; value: number }>) {
  return (
    <div className="rounded-lg bg-hull-raised px-3 py-3 text-center">
      <p className="text-2xl leading-none font-normal tabular-nums">{value}</p>
      <p className="mt-1.5 text-xs text-muted-foreground">{label}</p>
    </div>
  )
}

function BalanceSummary({ balance, year }: Readonly<{ balance: LeaveBalance; year: number }>) {
  const pct = balance.allocation > 0 ? Math.min(100, (balance.used / balance.allocation) * 100) : 0
  const rounded = Math.round(pct)
  return (
    <div className="space-y-4">
      <div className="grid grid-cols-3 gap-2">
        <BalanceFigure label="Allocated" value={balance.allocation} />
        <BalanceFigure label="Used" value={balance.used} />
        <BalanceFigure label="Remaining" value={balance.remaining} />
      </div>
      <HatchedProgress
        value={pct}
        hatched
        aria-label={`Annual leave used in ${year}`}
        aria-valuetext={`${rounded}% used`}
      />
      <p className="text-center text-xs text-muted-foreground">
        {rounded}% of {year} annual allocation used
      </p>
    </div>
  )
}

/** Annual leave for one employee and year: allocated, used, remaining. */
export function LeaveBalanceCard({
  employeeId,
  year,
  onEditAllocation,
}: Readonly<{
  employeeId: string
  year: number
  onEditAllocation: (current: number) => void
}>) {
  const balanceQuery = useLeaveBalance(employeeId, year)
  const balance = balanceQuery.data

  return (
    <GlassPanel
      title="Leave balance"
      meta={
        <Button
          size="sm"
          variant="ghost"
          disabled={balanceQuery.isLoading}
          onClick={() => onEditAllocation(balance?.allocation ?? 0)}
        >
          <PencilIcon />
          Allocation
        </Button>
      }
    >
      <QueryBody query={balanceQuery} isEmpty={!balance} empty={null} loadingLabel="Loading balance…">
        {balance && <BalanceSummary balance={balance} year={year} />}
      </QueryBody>
    </GlassPanel>
  )
}
