"use client"

import * as React from "react"
import { ArrowDownLeft, ArrowUpRight, Wallet } from "lucide-react"

import { cn } from "@/lib/utils"
import { Skeleton } from "@/components/ui/skeleton"
import { ErrorState } from "@/components/shared/data-states"
import { KpiCard } from "@/components/shared/stat-card"
import { plural } from "@/components/module-kit/kpi-value"
import { PANEL_CLASS } from "@/components/module-kit/list-panel"
import { useCurrency } from "@/src/hooks/use-currency"
import { formatMoney } from "@/src/lib/format"
import { isNegativeAmount, sumDecimalStrings } from "@/src/lib/petty-cash/format"
import type { PettyCashBalance } from "@/src/types/petty-cash"

interface PettyCashBalanceCardsProps {
  balances: PettyCashBalance[] | undefined
  isLoading: boolean
  /** A failed balance fetch, so no figure is shown rather than a wrong S$0.00. */
  error?: unknown
  onRetry?: () => void
  /**
   * Whether a date filter is active. Without one the API returns the current
   * float; with one it returns the net movement over that window — same numbers,
   * different meaning, so the copy has to say which.
   */
  hasDateWindow: boolean
  /** Resolves a `branch_id` to its name, for the per-branch breakdown. */
  branchName?: (branchId: string) => string | undefined
}

interface Totals {
  credit: string
  debit: string
  balance: string
  entries: number
  branches: number
}

function sumBalances(rows: readonly PettyCashBalance[]): Totals {
  return {
    credit: sumDecimalStrings(rows.map((row) => row.total_credit)),
    debit: sumDecimalStrings(rows.map((row) => row.total_debit)),
    balance: sumDecimalStrings(rows.map((row) => row.balance)),
    entries: rows.reduce((sum, row) => sum + row.entry_count, 0),
    branches: rows.length,
  }
}

/** Share of all money moved that went out (0–1). Visual only. */
function spendShare(totals: Totals): number {
  const credit = Number(totals.credit) || 0
  const debit = Number(totals.debit) || 0
  const flow = credit + debit
  return flow > 0 ? Math.min(1, debit / flow) : 0
}

function entriesNote(totals: Totals): string {
  if (totals.entries === 0) return ""
  const across = totals.branches > 1 ? ` across ${totals.branches} branches` : ""
  return ` · ${plural(totals.entries, "entry", "entries")}${across}`
}

const HERO_SEA =
  "bg-[linear-gradient(135deg,var(--p-sea),color-mix(in_oklab,var(--p-sea)_62%,white))]"
const HERO_ALARM =
  "bg-[linear-gradient(135deg,var(--p-alarm),color-mix(in_oklab,var(--p-alarm)_62%,white))]"

/**
 * The accent hero: what is left in the float (or the net movement over a date
 * window), with a bar showing how much of the money moved has gone out.
 */
function BalanceHero({
  totals,
  currency,
  isLoading,
  hasDateWindow,
}: {
  totals: Totals
  currency: string | null
  isLoading: boolean
  hasDateWindow: boolean
}) {
  const negative = isNegativeAmount(totals.balance)
  const spent = Math.round(spendShare(totals) * 100)
  const hint = hasDateWindow
    ? "Credits less debits over the selected dates"
    : "Current float — credits less debits, all time"

  return (
    <article
      className={cn(
        "flex min-h-36 flex-col justify-between gap-5 rounded-xl p-5 text-primary-foreground shadow-raised",
        negative ? HERO_ALARM : HERO_SEA,
      )}
    >
      <h2 className="flex items-center gap-2 text-sm font-medium">
        <Wallet aria-hidden className="size-4" strokeWidth={1.75} />
        {hasDateWindow ? "Net movement" : "Cash on hand"}
      </h2>
      {isLoading ? (
        <Skeleton className="h-10 w-48 bg-primary-foreground/25" />
      ) : (
        <div className="space-y-3">
          <p className="text-[2.5rem] leading-none font-normal tracking-tight tabular-nums">
            {formatMoney(totals.balance, currency)}
          </p>
          <div
            role="progressbar"
            aria-label="Share of money moved that went out"
            aria-valuenow={spent}
            aria-valuemin={0}
            aria-valuemax={100}
            className="h-3 overflow-hidden rounded-full bg-[repeating-linear-gradient(135deg,color-mix(in_oklab,var(--primary-foreground)_35%,transparent)_0_2px,transparent_2px_7px)]"
          >
            <div className="h-full rounded-full bg-primary-foreground" style={{ width: `${spent}%` }} />
          </div>
          <p className="text-xs text-primary-foreground/85">
            {hint}
            {entriesNote(totals)}
          </p>
        </div>
      )}
    </article>
  )
}

/** Per-branch float, for a ROOT_ADMIN looking across branches. */
function BranchBreakdown({
  balances,
  branchName,
}: {
  balances: readonly PettyCashBalance[]
  branchName?: (branchId: string) => string | undefined
}) {
  const { money } = useCurrency()
  return (
    <section className={PANEL_CLASS}>
      <h3 className="text-[0.9375rem] font-medium">By branch</h3>
      <ul className="grid gap-2 sm:grid-cols-2 xl:grid-cols-3">
        {balances.map((row) => (
          <li
            key={row.branch_id}
            className="flex items-center justify-between gap-4 rounded-lg bg-hull-raised px-4 py-3"
          >
            <div className="min-w-0">
              <p className="truncate font-medium">{branchName?.(row.branch_id) ?? row.branch_id}</p>
              <p className="text-xs text-muted-foreground">
                {money(row.total_credit, row.branch_id)} in · {money(row.total_debit, row.branch_id)} out ·{" "}
                {plural(row.entry_count, "entry", "entries")}
              </p>
            </div>
            <p
              className={cn(
                "shrink-0 text-lg tabular-nums",
                isNegativeAmount(row.balance) && "text-alarm",
              )}
            >
              {money(row.balance, row.branch_id)}
            </p>
          </li>
        ))}
      </ul>
    </section>
  )
}

/**
 * Petty cash totals for the current filter: what is left (the accent hero),
 * cash in and cash out.
 *
 * The API answers with one row per branch, so for a ROOT_ADMIN looking across
 * branches the cards show the org-wide sum and a per-branch breakdown sits
 * underneath. Sums are computed on integer cents (`sumDecimalStrings`), never on
 * floats, so the figures agree with the server's own arithmetic.
 */
export function PettyCashBalanceCards({
  balances,
  isLoading,
  error,
  onRetry,
  hasDateWindow,
  branchName,
}: PettyCashBalanceCardsProps) {
  const totals = React.useMemo(() => sumBalances(balances ?? []), [balances])
  const { sharedCurrency } = useCurrency()
  const currency = sharedCurrency((balances ?? []).map((row) => row.branch_id))

  // A money figure must never be guessed at: a failed fetch shows the failure,
  // not an S$0.00 that reads as a real balance.
  if (error !== undefined && error !== null && !balances) {
    return <ErrorState error={error} onRetry={onRetry} className="py-8" />
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-[1.5fr_1fr_1fr]">
        <div className="md:col-span-2 xl:col-span-1">
          <BalanceHero totals={totals} currency={currency} isLoading={isLoading} hasDateWindow={hasDateWindow} />
        </div>
        <KpiCard
          label="Cash in"
          icon={ArrowDownLeft}
          value={formatMoney(totals.credit, currency)}
          loading={isLoading}
          caption="Credits — float top-ups"
          tone="ok"
        />
        <KpiCard
          label="Cash out"
          icon={ArrowUpRight}
          value={formatMoney(totals.debit, currency)}
          loading={isLoading}
          caption="Debits — recorded spends"
          tone="accent"
        />
      </div>

      {/* Only meaningful for a ROOT_ADMIN viewing more than one branch. */}
      {!isLoading && balances && balances.length > 1 && (
        <BranchBreakdown balances={balances} branchName={branchName} />
      )}
    </div>
  )
}
