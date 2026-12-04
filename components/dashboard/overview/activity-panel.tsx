"use client"

import { ArrowDownLeft, ArrowUpRight, FileSpreadsheet, FileText, History, type LucideIcon } from "lucide-react"

import { cn } from "@/lib/utils"
import { formatRelative } from "@/src/lib/format"
import { formatSignedAmount } from "@/src/lib/petty-cash/format"
import type { InvoiceListResponse } from "@/src/types/invoice"
import type { PettyCashEntryListResponse } from "@/src/types/petty-cash"
import { OverviewPanel, PanelEmpty, PanelError, PanelSkeleton, RowLink, type QueryState } from "./panel"

interface ActivityItem {
  id: string
  at: string
  href: string
  icon: LucideIcon
  tone: string
  title: string
  detail: string
  amount?: string
  amountTone?: string
}

const LIMIT = 7

/** Latest petty cash movements and invoice uploads, newest first. */
export function ActivityPanel({
  cash,
  invoices,
  branchName,
  className,
}: {
  cash: QueryState<PettyCashEntryListResponse>
  invoices: QueryState<InvoiceListResponse>
  /** Resolves a branch id to its name (organisation view only). */
  branchName?: (id: string) => string | undefined
  className?: string
}) {
  const where = (branchId: string) => {
    const name = branchName?.(branchId)
    return name ? ` at ${name}` : ""
  }

  const items: ActivityItem[] = [
    ...(cash.data?.items ?? []).map((entry): ActivityItem => {
      const credit = entry.entry_type === "CREDIT"
      return {
        id: `cash-${entry.id}`,
        at: entry.created_at,
        href: `/petty-cash/${entry.id}`,
        icon: credit ? ArrowDownLeft : ArrowUpRight,
        tone: credit ? "text-ok" : "text-bronze",
        title: entry.description?.trim() || entry.category || (credit ? "Petty cash top-up" : "Petty cash spend"),
        detail: `${credit ? "Top-up" : "Spend"}${entry.category ? ` for ${entry.category}` : ""}${where(entry.branch_id)}`,
        amount: formatSignedAmount(entry.entry_type, entry.amount),
        amountTone: credit ? "text-ok" : "text-foreground",
      }
    }),
    ...(invoices.data?.items ?? []).map(
      (invoice): ActivityItem => ({
        id: `invoice-${invoice.id}`,
        at: invoice.created_at,
        href: "/invoices",
        icon: invoice.file_type === "EXCEL" ? FileSpreadsheet : FileText,
        tone: "text-sea",
        title: invoice.description?.trim() || invoice.filename,
        detail: `Invoice uploaded${where(invoice.branch_id)}`,
      })
    ),
  ]
    .sort((a, b) => b.at.localeCompare(a.at))
    .slice(0, LIMIT)

  const loading = cash.isLoading || invoices.isLoading
  const bothFailed = cash.isError && invoices.isError
  const partial = !bothFailed && (cash.isError || invoices.isError)

  return (
    <OverviewPanel title="Recent activity" icon={History} description="Petty cash and invoices, newest first" className={className}>
      {loading ? (
        <PanelSkeleton rows={5} label="Loading recent activity" />
      ) : bothFailed ? (
        <PanelError
          error={cash.error}
          onRetry={() => {
            cash.refetch()
            invoices.refetch()
          }}
        />
      ) : items.length === 0 ? (
        <PanelEmpty icon={History} title="Nothing recorded yet" description="Petty cash entries and invoice uploads will show up here." />
      ) : (
        <ol className="space-y-0.5" aria-label="Recent activity">
          {items.map((item) => (
            <li key={item.id}>
              <RowLink href={item.href}>
                <span className={cn("grid size-8 shrink-0 place-items-center rounded-lg bg-white/[0.04]", item.tone)}>
                  <item.icon className="size-4" aria-hidden />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-medium text-foreground">{item.title}</span>
                  <span className="block truncate text-xs text-muted-foreground">{item.detail}</span>
                </span>
                <span className="shrink-0 text-right">
                  {item.amount && (
                    <span className={cn("block text-sm font-medium tabular-nums", item.amountTone)}>{item.amount}</span>
                  )}
                  <time dateTime={item.at} className="block text-xs text-muted-foreground">
                    {formatRelative(item.at)}
                  </time>
                </span>
              </RowLink>
            </li>
          ))}
        </ol>
      )}
      {partial && (
        <p className="mt-3 text-xs text-muted-foreground">
          {cash.isError ? "Petty cash" : "Invoices"} couldn’t be loaded, so only part of the activity is shown.
        </p>
      )}
    </OverviewPanel>
  )
}
