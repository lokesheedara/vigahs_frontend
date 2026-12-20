"use client"

import Link from "next/link"
import { ArrowDownLeft, ArrowUpRight, TriangleAlert, Wallet } from "lucide-react"

import { cn } from "@/lib/utils"
import { useCurrency } from "@/src/hooks/use-currency"
import { isNegativeAmount } from "@/src/lib/petty-cash/format"
import type { PettyCashBalance } from "@/src/types/petty-cash"
import { OverviewPanel, PanelEmpty, PanelError, PanelSkeleton, type QueryState } from "./panel"

/** Display-only magnitude for bar lengths; the shown figures stay exact strings. */
const magnitude = (value: string) => Math.abs(Number(value)) || 0

const BAR_FILL = { sea: "fill-sea", alarm: "fill-alarm", ok: "fill-ok", bronze: "fill-bronze" }
const SEA_GLOW = "drop-shadow(0 0 4px color-mix(in oklab, var(--p-sea) 45%, transparent))"

/** Horizontal bar drawn in SVG, scaled against the largest figure in the set. */
function Bar({ value, max, tone }: { value: number; max: number; tone: "sea" | "alarm" | "ok" | "bronze" }) {
  const width = max > 0 ? Math.max(1.5, (value / max) * 100) : 0
  return (
    <svg viewBox="0 0 100 6" preserveAspectRatio="none" className="block h-2 w-full overflow-visible" aria-hidden>
      <rect x="0" y="0" width="100" height="6" rx="3" className="fill-white/5" />
      {value > 0 && (
        <rect
          x="0"
          y="0"
          width={width}
          height="6"
          rx="3"
          fillOpacity={0.85}
          className={cn(BAR_FILL[tone], "transition-[width] duration-700 ease-out")}
          style={{ filter: tone === "sea" ? SEA_GLOW : undefined }}
        />
      )}
    </svg>
  )
}

/**
 * Petty cash on hand: one bar per branch for the organisation, or money in
 * against money out for a single branch.
 */
export function CashPanel({
  query,
  branchName,
  className,
}: {
  query: QueryState<PettyCashBalance[]>
  /** Resolves a branch id to its name (organisation view only). */
  branchName?: (id: string) => string | undefined
  className?: string
}) {
  const rows = query.data ?? []

  return (
    <OverviewPanel
      title="Cash on hand"
      icon={Wallet}
      description={branchName ? "Petty cash float by branch" : "Your branch’s petty cash float"}
      href="/petty-cash"
      hrefLabel="Petty cash"
      className={className}
    >
      {query.isLoading ? (
        <PanelSkeleton rows={3} label="Loading petty cash" />
      ) : query.isError ? (
        <PanelError error={query.error} onRetry={() => query.refetch()} />
      ) : rows.length === 0 ? (
        <PanelEmpty
          icon={Wallet}
          title="No petty cash yet"
          description="Record a top-up to start tracking the float."
          action={
            <Link href="/petty-cash" className="text-sm font-medium text-sea underline-offset-4 hover:underline">
              Record petty cash
            </Link>
          }
        />
      ) : branchName && rows.length > 1 ? (
        <BranchBars rows={rows} branchName={branchName} />
      ) : (
        <InOut row={rows[0]} />
      )}
    </OverviewPanel>
  )
}

function BranchBars({ rows, branchName }: { rows: PettyCashBalance[]; branchName: (id: string) => string | undefined }) {
  const { money } = useCurrency()
  const sorted = [...rows].sort((a, b) => Number(b.balance) - Number(a.balance))
  const max = Math.max(...sorted.map((r) => magnitude(r.balance)))
  return (
    <ul className="space-y-4" aria-label="Balance by branch">
      {sorted.map((row) => {
        const negative = isNegativeAmount(row.balance)
        return (
          <li key={row.branch_id}>
            <div className="mb-1.5 flex items-baseline justify-between gap-3 text-sm">
              <span className="min-w-0 truncate text-foreground">{branchName(row.branch_id) ?? "Unknown branch"}</span>
              <span className={cn("shrink-0 font-medium tabular-nums", negative ? "text-alarm" : "text-sea")}>
                {negative && <TriangleAlert className="mr-1 inline size-3.5 -translate-y-px" aria-label="Overdrawn" />}
                {money(row.balance, row.branch_id)}
              </span>
            </div>
            <Bar value={magnitude(row.balance)} max={max} tone={negative ? "alarm" : "sea"} />
            <p className="mt-1 text-xs text-muted-foreground">
              {row.entry_count} {row.entry_count === 1 ? "entry" : "entries"}
            </p>
          </li>
        )
      })}
    </ul>
  )
}

function InOut({ row }: { row: PettyCashBalance }) {
  const { money } = useCurrency()
  const negative = isNegativeAmount(row.balance)
  const max = Math.max(magnitude(row.total_credit), magnitude(row.total_debit))
  return (
    <div className="flex flex-1 flex-col gap-5">
      <div>
        <p className={cn("text-3xl font-medium tabular-nums", negative ? "text-alarm" : "text-sea")}>
          {money(row.balance, row.branch_id)}
        </p>
        <p className="mt-1 flex items-center gap-1.5 text-xs text-muted-foreground">
          {negative && <TriangleAlert className="size-3.5 text-alarm" aria-hidden />}
          {negative ? "Overdrawn: spends exceed top-ups" : `Balance across ${row.entry_count} ${row.entry_count === 1 ? "entry" : "entries"}`}
        </p>
      </div>
      <ul className="space-y-3.5">
        <li>
          <div className="mb-1.5 flex items-center justify-between gap-3 text-sm">
            <span className="inline-flex items-center gap-1.5 text-muted-foreground">
              <ArrowDownLeft className="size-3.5 text-ok" aria-hidden />
              Topped up
            </span>
            <span className="font-medium text-foreground tabular-nums">{money(row.total_credit, row.branch_id)}</span>
          </div>
          <Bar value={magnitude(row.total_credit)} max={max} tone="ok" />
        </li>
        <li>
          <div className="mb-1.5 flex items-center justify-between gap-3 text-sm">
            <span className="inline-flex items-center gap-1.5 text-muted-foreground">
              <ArrowUpRight className="size-3.5 text-bronze" aria-hidden />
              Spent
            </span>
            <span className="font-medium text-foreground tabular-nums">{money(row.total_debit, row.branch_id)}</span>
          </div>
          <Bar value={magnitude(row.total_debit)} max={max} tone="bronze" />
        </li>
      </ul>
    </div>
  )
}
