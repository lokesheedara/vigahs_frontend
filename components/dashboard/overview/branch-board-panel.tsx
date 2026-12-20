"use client"

import Link from "next/link"
import { Building2, ChevronRightIcon, CircleCheck, CircleSlash, TriangleAlert, type LucideIcon } from "lucide-react"

import { cn } from "@/lib/utils"
import { ViewAsBranchButton } from "@/components/branches/view-as-branch-button"
import { formatMoney } from "@/src/lib/format"
import { isNegativeAmount } from "@/src/lib/petty-cash/format"
import { describeBranchWatch, type BoardTone, type BranchBoardRow } from "./branch-board"
import { formatHeroMoney } from "./use-overview-data"
import { OverviewPanel, PanelEmpty, PanelError, PanelSkeleton, type QueryState } from "./panel"

const NOT_LOADED = "—"
const BRANCHES_HREF = "/branches"

interface BranchBoardPanelProps {
  query: Pick<QueryState<unknown>, "isLoading" | "isError" | "error" | "refetch">
  rows: BranchBoardRow[]
  /** The fleet/stock scan hit its page limit, so per-branch figures may be low. */
  partial?: boolean
  className?: string
}

/**
 * The root admin's branch board: every location side by side with its staff,
 * fleet, float and watch list, and a way into each branch's own view.
 */
export function BranchBoardPanel({ query, rows, partial, className }: BranchBoardPanelProps) {
  return (
    <OverviewPanel
      title="Branch board"
      icon={Building2}
      description="Every location side by side. View as a branch to work inside its scope."
      href={BRANCHES_HREF}
      hrefLabel="Manage branches"
      className={className}
    >
      <BoardBody query={query} rows={rows} />
      {partial && (
        <p className="mt-3 text-xs text-muted-foreground">
          Fleet and stock figures cover the first 100 active records company-wide.
        </p>
      )}
    </OverviewPanel>
  )
}

function BoardBody({ query, rows }: Pick<BranchBoardPanelProps, "query" | "rows">) {
  if (query.isLoading) return <PanelSkeleton rows={3} label="Loading branches" />
  if (query.isError) return <PanelError error={query.error} onRetry={() => query.refetch()} />
  if (rows.length === 0) {
    return (
      <PanelEmpty
        icon={Building2}
        title="No branches yet"
        description="Create your first branch to start onboarding admins and employees."
        action={
          <Link href={BRANCHES_HREF} className="text-sm font-medium text-sea underline-offset-4 hover:underline">
            Go to branches
          </Link>
        }
      />
    )
  }
  return (
    <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3" aria-label="Branch board">
      {rows.map((row) => (
        <li key={row.branch.id}>
          <BranchCard row={row} />
        </li>
      ))}
    </ul>
  )
}

const TONE_STYLE: Record<BoardTone, { ring: string; text: string; icon: LucideIcon }> = {
  alarm: { ring: "before:bg-alarm", text: "text-alarm", icon: TriangleAlert },
  bronze: { ring: "before:bg-bronze", text: "text-bronze", icon: TriangleAlert },
  ok: { ring: "before:bg-ok/60", text: "text-ok", icon: CircleCheck },
}

function BranchCard({ row }: { row: BranchBoardRow }) {
  const { branch } = row
  const tone = row.tone ? TONE_STYLE[row.tone] : undefined
  const watch = describeBranchWatch(row)
  const attention = row.fleetDue !== undefined && row.stockIssues !== undefined ? row.fleetDue + row.stockIssues : undefined

  return (
    <article
      aria-label={branch.name}
      className={cn(
        "group relative flex h-full flex-col overflow-hidden rounded-xl border border-white/[0.07] bg-abyss-deep/40 p-4 transition-[border-color,background-color,transform] duration-200 hover:border-white/[0.14] hover:bg-white/[0.03] motion-safe:hover:-translate-y-0.5",
        // A thin status rail along the top edge, coloured by the watch list.
        "before:absolute before:inset-x-0 before:top-0 before:h-px before:opacity-70",
        tone?.ring ?? "before:bg-white/10",
        !branch.is_active && "opacity-70"
      )}
    >
      <header className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <Link
            href={`${BRANCHES_HREF}/${branch.id}`}
            className="inline-flex max-w-full items-center gap-1 rounded-md text-sm font-semibold text-foreground outline-none hover:text-sea focus-visible:ring-2 focus-visible:ring-ring"
          >
            <span className="truncate">{branch.name}</span>
            <ChevronRightIcon className="size-3.5 shrink-0 opacity-0 transition-opacity group-hover:opacity-100" aria-hidden />
          </Link>
          <p className="truncate text-xs text-muted-foreground">{branch.address}</p>
        </div>
        {!branch.is_active && (
          <span className="inline-flex shrink-0 items-center gap-1 text-xs text-muted-foreground">
            <CircleSlash className="size-3.5" aria-hidden />
            Inactive
          </span>
        )}
      </header>

      <dl className="mt-4 grid grid-cols-4 gap-2 border-t border-white/[0.06] pt-3">
        <BoardStat label="Staff" value={row.staff} />
        <BoardStat label="Vehicles" value={row.vehicles} />
        <BoardStat
          label="Cash"
          value={row.cash === undefined ? undefined : formatHeroMoney(Number(row.cash), row.branch.currency)}
          title={row.cash === undefined ? undefined : formatMoney(row.cash, row.branch.currency)}
          className={row.cash !== undefined && isNegativeAmount(row.cash) ? "text-alarm" : undefined}
        />
        <BoardStat label="Attention" value={attention} className={tone && attention ? tone.text : undefined} />
      </dl>

      <div className="mt-3 flex min-h-5 items-center gap-1.5 text-xs">
        {tone && watch && (
          <>
            <tone.icon className={cn("size-3.5 shrink-0", tone.text)} aria-hidden />
            <span className="truncate text-muted-foreground">{watch}</span>
          </>
        )}
      </div>

      <footer className="mt-4 flex items-center gap-2">
        <ViewAsBranchButton branch={branch} size="sm" className="flex-1" />
      </footer>
    </article>
  )
}

interface BoardStatProps {
  label: string
  value: number | string | undefined
  /** Exact value, when `value` is abbreviated. */
  title?: string
  className?: string
}

function BoardStat({ label, value, title, className }: BoardStatProps) {
  return (
    <div className="flex min-w-0 flex-col-reverse">
      <dt className="truncate text-[11px] text-muted-foreground">{label}</dt>
      <dd title={title} className={cn("truncate font-display text-[0.9375rem] font-medium tabular-nums text-sea", className)}>
        {value ?? NOT_LOADED}
      </dd>
    </div>
  )
}
