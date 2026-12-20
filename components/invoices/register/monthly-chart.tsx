"use client"

import { cn } from "@/lib/utils"
import { POPUP_SURFACE } from "@/components/ui/popup-surface"
import { Skeleton } from "@/components/ui/skeleton"
import { useCurrency } from "@/src/hooks/use-currency"
import { formatMoney } from "@/src/lib/format"
import { toMonthBars, type MonthBar } from "@/src/lib/invoice-register/chart"
import type { InvoiceMonthTotals } from "@/src/types/invoice-entry"

/** The credit-note part of a bar and its legend swatch. */
const CREDIT_FILL = "bg-sea/30"

/** Bars never shrink below this, so a small month is still visible. */
const MIN_VISIBLE_PERCENT = 2

interface MonthlyChartProps {
  months: InvoiceMonthTotals[] | undefined
  isLoading: boolean
  year: number
}

/** Keep the tooltip inside the panel: edge months open inward. */
function tooltipAlign(month: number): string {
  if (month <= 3) return "left-0"
  if (month >= 10) return "right-0"
  return "left-1/2 -translate-x-1/2"
}

function percent(ratio: number): string {
  return `${ratio > 0 ? Math.max(MIN_VISIBLE_PERCENT, ratio * 100) : 0}%`
}

function LegendSwatch({ className, label }: { className: string; label: string }) {
  return (
    <span className="inline-flex items-center gap-1.5">
      <span aria-hidden className={cn("size-2.5 rounded-full", className)} />
      {label}
    </span>
  )
}

/**
 * One month as a rounded pill on a hatched track: the filled height is the
 * invoiced amount, split into what was settled (accent, bottom) and the credit
 * note (pale accent, top).
 */
function MonthColumn({ bar }: { bar: MonthBar }) {
  const currency = useCurrency().scopeCurrency
  const creditRatio = Math.max(0, bar.invoicedRatio - bar.settledRatio)
  return (
    <div className="group relative flex h-full flex-col items-center justify-end gap-2">
      <div className="hatched relative flex w-full max-w-9 flex-1 flex-col justify-end overflow-hidden rounded-full">
        {bar.count > 0 && (
          <div
            className="flex w-full flex-col justify-end overflow-hidden rounded-full"
            style={{ height: percent(bar.invoicedRatio) }}
          >
            {creditRatio > 0 && (
              <div
                className={cn("w-full shrink-0", CREDIT_FILL)}
                style={{ height: `${(creditRatio / bar.invoicedRatio) * 100}%` }}
              />
            )}
            <div className="w-full flex-1 bg-sea transition-opacity group-hover:opacity-90" />
          </div>
        )}
      </div>
      <span className="text-[0.6875rem] font-medium text-muted-foreground">{bar.label}</span>

      {/* Hover detail. Keyboard and screen-reader users get the table below. */}
      <div
        aria-hidden
        className={cn(
          POPUP_SURFACE,
          "pointer-events-none absolute top-0 z-10 w-44 p-3 text-xs opacity-0 group-hover:opacity-100",
          tooltipAlign(bar.month),
        )}
      >
        <p className="font-medium text-foreground">
          {bar.label} · {bar.count} {bar.count === 1 ? "invoice" : "invoices"}
        </p>
        <dl className="mt-2 grid grid-cols-[1fr_auto] gap-x-3 gap-y-1 tabular-nums">
          <dt className="text-muted-foreground">Invoiced</dt>
          <dd className="text-right text-foreground">{formatMoney(bar.amount, currency)}</dd>
          <dt className="text-muted-foreground">Credit note</dt>
          <dd className="text-right text-foreground">{formatMoney(bar.creditNote, currency)}</dd>
          <dt className="text-muted-foreground">Settled</dt>
          <dd className="text-right text-foreground">{formatMoney(bar.settlement, currency)}</dd>
        </dl>
      </div>
    </div>
  )
}

/** Compact 12-month view of the year's invoiced vs settled amounts. */
export function MonthlyChart({ months, isLoading, year }: MonthlyChartProps) {
  const currency = useCurrency().scopeCurrency
  if (isLoading || !months) {
    return <Skeleton className="h-40 w-full rounded-xl" />
  }

  const bars = toMonthBars(months)
  return (
    <figure className="space-y-3">
      <div
        role="img"
        aria-label={`Invoiced and settled amounts by month for ${year}`}
        className="grid h-44 grid-cols-12 items-end gap-1.5 sm:gap-3"
      >
        {bars.map((bar) => (
          <MonthColumn key={bar.month} bar={bar} />
        ))}
      </div>
      <figcaption className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground">
        <LegendSwatch className="bg-sea" label="Settled" />
        <LegendSwatch className={CREDIT_FILL} label="Credit note" />
        <span>Full bar = invoiced</span>
      </figcaption>

      <table className="sr-only">
        <caption>Monthly invoice totals, {year}</caption>
        <thead>
          <tr>
            <th scope="col">Month</th>
            <th scope="col">Invoices</th>
            <th scope="col">Invoiced</th>
            <th scope="col">Credit note</th>
            <th scope="col">Settled</th>
          </tr>
        </thead>
        <tbody>
          {bars.map((bar) => (
            <tr key={bar.month}>
              <th scope="row">{bar.label}</th>
              <td>{bar.count}</td>
              <td>{formatMoney(bar.amount, currency)}</td>
              <td>{formatMoney(bar.creditNote, currency)}</td>
              <td>{formatMoney(bar.settlement, currency)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </figure>
  )
}
