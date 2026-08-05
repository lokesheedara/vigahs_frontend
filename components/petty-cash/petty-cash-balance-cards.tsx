"use client"

import * as React from "react"
import { ArrowDownLeft, ArrowUpRight, Wallet } from "lucide-react"

import { cn } from "@/lib/utils"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Separator } from "@/components/ui/separator"
import { ErrorState } from "@/components/shared/data-states"
import { StatCard } from "@/components/shared/stat-card"
import { formatMoney } from "@/src/lib/format"
import { isNegativeAmount, sumDecimalStrings } from "@/src/lib/petty-cash/format"
import type { PettyCashBalance } from "@/src/types/petty-cash"

interface PettyCashBalanceCardsProps {
  balances: PettyCashBalance[] | undefined
  isLoading: boolean
  /** A failed balance fetch, so no figure is shown rather than a wrong ₹0.00. */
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

/**
 * Petty cash totals for the current filter: cash in, cash out, and what is left.
 *
 * The API answers with one row per branch, so for a ROOT_ADMIN looking across
 * branches the cards show the org-wide sum and a per-branch breakdown sits
 * underneath. Sums are computed on integer paise (`sumDecimalStrings`), never on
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
  const totals = React.useMemo(() => {
    const rows = balances ?? []
    return {
      credit: sumDecimalStrings(rows.map((row) => row.total_credit)),
      debit: sumDecimalStrings(rows.map((row) => row.total_debit)),
      balance: sumDecimalStrings(rows.map((row) => row.balance)),
      entries: rows.reduce((sum, row) => sum + row.entry_count, 0),
      branches: rows.length,
    }
  }, [balances])

  const balanceLabel = hasDateWindow ? "Net movement" : "Cash on hand"
  const balanceHint = hasDateWindow
    ? "Credits less debits over the selected dates"
    : "Current float — credits less debits, all time"

  // A money figure must never be guessed at: a failed fetch shows the failure,
  // not a ₹0.00 that reads as a real balance.
  if (error !== undefined && error !== null && !balances) {
    return <ErrorState error={error} onRetry={onRetry} className="py-8" />
  }

  return (
    <div className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <StatCard
          label="Cash in"
          value={formatMoney(totals.credit)}
          icon={ArrowDownLeft}
          accent="emerald"
          hint="Credits — float top-ups"
          loading={isLoading}
        />
        <StatCard
          label="Cash out"
          value={formatMoney(totals.debit)}
          icon={ArrowUpRight}
          accent="amber"
          hint="Debits — recorded spends"
          loading={isLoading}
        />
        <StatCard
          label={balanceLabel}
          value={
            <span
              className={cn(isNegativeAmount(totals.balance) && "text-destructive")}
            >
              {formatMoney(totals.balance)}
            </span>
          }
          icon={Wallet}
          accent="primary"
          hint={
            <>
              {balanceHint}
              {totals.entries > 0 && (
                <>
                  {" · "}
                  {totals.entries} {totals.entries === 1 ? "entry" : "entries"}
                  {totals.branches > 1 && ` across ${totals.branches} branches`}
                </>
              )}
            </>
          }
          loading={isLoading}
        />
      </div>

      {/* Only meaningful for a ROOT_ADMIN viewing more than one branch. */}
      {!isLoading && (balances?.length ?? 0) > 1 && (
        <Card>
          <CardHeader>
            <CardTitle>By branch</CardTitle>
          </CardHeader>
          <Separator />
          <CardContent className="pt-1">
            <dl className="divide-y divide-border text-sm">
              {balances?.map((row) => (
                <div
                  key={row.branch_id}
                  className="flex items-baseline justify-between gap-4 py-2"
                >
                  <dt className="min-w-0">
                    <span className="block truncate font-medium">
                      {branchName?.(row.branch_id) ?? row.branch_id}
                    </span>
                    <span className="text-xs text-muted-foreground">
                      {formatMoney(row.total_credit)} in ·{" "}
                      {formatMoney(row.total_debit)} out · {row.entry_count}{" "}
                      {row.entry_count === 1 ? "entry" : "entries"}
                    </span>
                  </dt>
                  <dd
                    className={cn(
                      "shrink-0 font-medium tabular-nums",
                      isNegativeAmount(row.balance) && "text-destructive",
                    )}
                  >
                    {formatMoney(row.balance)}
                  </dd>
                </div>
              ))}
            </dl>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
