"use client"

import Link from "next/link"
import { Boxes, CircleCheck, PackageMinus, PackageX, ShieldAlert, type LucideIcon } from "lucide-react"

import { cn } from "@/lib/utils"
import { formatQuantity } from "@/src/lib/inventories/format"
import type { InventoryItemListResponse } from "@/src/types/inventory"
import { LOW_STOCK_THRESHOLD, describeInspection, summariseStock, type StockIssue, type StockWatch } from "./compliance"
import { OverviewPanel, PanelEmpty, PanelError, PanelSkeleton, RowLink, type QueryState } from "./panel"

const ISSUE_META: Record<StockIssue, { label: string; icon: LucideIcon; text: string; hint: string }> = {
  out: { label: "Out of stock", icon: PackageX, text: "text-alarm", hint: "Nothing left" },
  inspection: { label: "Inspection overdue", icon: ShieldAlert, text: "text-alarm", hint: "Past its yearly inspection" },
  low: { label: "Running low", icon: PackageMinus, text: "text-bronze", hint: `${LOW_STOCK_THRESHOLD} or fewer left` },
}

const ORDER: StockIssue[] = ["out", "inspection", "low"]

/** Stock lines that are empty, nearly empty or overdue an inspection. */
export function StockPanel({
  query,
  todayIso,
  className,
}: {
  query: QueryState<InventoryItemListResponse>
  todayIso: string | null
  className?: string
}) {
  const items = query.data?.items ?? []
  const total = query.data?.total ?? 0

  return (
    <OverviewPanel
      title="Stock and gear"
      icon={Boxes}
      description="Empty or low lines, and gear past its inspection"
      href="/inventories"
      hrefLabel="Inventory"
      className={className}
    >
      {query.isLoading || !todayIso ? (
        <PanelSkeleton label="Loading inventory" />
      ) : query.isError ? (
        <PanelError error={query.error} onRetry={() => query.refetch()} />
      ) : items.length === 0 ? (
        <PanelEmpty
          icon={Boxes}
          title="No stock recorded"
          description="Add slings, shackles, load cells and consumables to keep an eye on them here."
          action={
            <Link href="/inventories" className="text-sm font-medium text-sea underline-offset-4 hover:underline">
              Go to inventory
            </Link>
          }
        />
      ) : (
        <StockBody items={items} total={total} todayIso={todayIso} />
      )}
    </OverviewPanel>
  )
}

function StockBody({
  items,
  total,
  todayIso,
}: {
  items: InventoryItemListResponse["items"]
  total: number
  todayIso: string
}) {
  const { counts, attention } = summariseStock(items, todayIso)
  const shown = attention.slice(0, 5)

  return (
    <div className="flex flex-1 flex-col gap-4">
      <ul className="grid grid-cols-3 gap-2" aria-label="Stock issues">
        {ORDER.map((issue) => {
          const meta = ISSUE_META[issue]
          const n = counts[issue]
          return (
            <li key={issue} className="rounded-xl border border-white/[0.06] bg-abyss-deep/40 px-3 py-2.5">
              <span className="flex items-center gap-1.5">
                <meta.icon className={cn("size-3.5 shrink-0", n > 0 ? meta.text : "text-muted-foreground")} aria-hidden />
                <span className={cn("text-xl font-medium tabular-nums", n > 0 ? "text-foreground" : "text-muted-foreground")}>
                  {n}
                </span>
              </span>
              <span className="mt-0.5 block text-[11px] leading-snug text-muted-foreground sm:text-xs">{meta.label}</span>
            </li>
          )
        })}
      </ul>

      {shown.length === 0 ? (
        <p className="flex items-center gap-2 rounded-xl bg-ok/[0.07] px-3 py-3 text-sm text-foreground">
          <CircleCheck className="size-4 shrink-0 text-ok" aria-hidden />
          All {items.length} active lines are stocked and in date.
        </p>
      ) : (
        <ul className="space-y-0.5" aria-label="Stock needing attention">
          {shown.map((watch) => (
            <StockRow key={watch.item.id} watch={watch} />
          ))}
        </ul>
      )}

      {(attention.length > shown.length || total > items.length) && (
        <p className="mt-auto text-xs text-muted-foreground">
          {attention.length > shown.length && `${attention.length - shown.length} more need a look. `}
          {total > items.length && `Checked the latest ${items.length} of ${total} lines.`}
        </p>
      )}
    </div>
  )
}

function StockRow({ watch }: { watch: StockWatch }) {
  const { item, issue, inspection } = watch
  const meta = ISSUE_META[issue]
  return (
    <li>
      <RowLink href={`/inventories/${item.id}`}>
        <span className={cn("grid size-8 shrink-0 place-items-center rounded-lg bg-white/[0.04]", meta.text)}>
          <meta.icon className="size-4" aria-hidden />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block truncate text-sm font-medium text-foreground">{item.name}</span>
          <span className="block truncate text-xs text-muted-foreground">
            {item.item_code}, {inspection ? `inspection ${describeInspection(inspection).toLowerCase()}` : meta.hint.toLowerCase()}
          </span>
        </span>
        <span className="shrink-0 text-right">
          <span className="block text-sm font-medium text-foreground tabular-nums">{formatQuantity(item.quantity, item.unit)}</span>
          <span className={cn("block text-xs font-medium", meta.text)}>{meta.label}</span>
        </span>
      </RowLink>
    </li>
  )
}
