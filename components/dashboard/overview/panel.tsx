import * as React from "react"
import Link from "next/link"
import { ChevronRightIcon, type LucideIcon } from "lucide-react"

import { cn } from "@/lib/utils"
import { Skeleton } from "@/components/ui/skeleton"
import { EmptyState, ErrorState } from "@/components/shared/data-states"

/** The slice of a TanStack query result a panel needs. */
export interface QueryState<T> {
  data?: T
  isLoading: boolean
  isError: boolean
  error: unknown
  refetch: () => unknown
}

interface OverviewPanelProps {
  title: string
  icon?: LucideIcon
  /** Short context under the title. */
  description?: React.ReactNode
  /** Link to the full module, shown top right. */
  href?: string
  hrefLabel?: string
  children: React.ReactNode
  className?: string
}

/** Glass panel for the dashboard bento. */
export function OverviewPanel({
  title,
  icon: Icon,
  description,
  href,
  hrefLabel = "View all",
  children,
  className,
}: OverviewPanelProps) {
  const headingId = React.useId()
  return (
    <section
      aria-labelledby={headingId}
      className={cn(
        "relative flex min-w-0 flex-col overflow-hidden rounded-2xl border border-white/[0.08] bg-card/70 p-5 shadow-float backdrop-blur-md sm:p-6",
        className
      )}
    >
      <span
        aria-hidden
        className="pointer-events-none absolute inset-x-8 top-0 h-px bg-gradient-to-r from-transparent via-white/20 to-transparent"
      />
      <header className="mb-4 flex items-start justify-between gap-3">
        <div className="flex min-w-0 items-start gap-3">
          {Icon && (
            <span className="mt-0.5 grid size-8 shrink-0 place-items-center rounded-lg bg-sea/10 text-sea ring-1 ring-sea/20">
              <Icon className="size-4" aria-hidden />
            </span>
          )}
          <div className="min-w-0">
            <h2 id={headingId} className="text-[15px] font-semibold text-foreground">
              {title}
            </h2>
            {description && <p className="mt-0.5 text-xs text-muted-foreground">{description}</p>}
          </div>
        </div>
        {href && (
          <Link
            href={href}
            className="-mr-1.5 inline-flex shrink-0 items-center gap-0.5 rounded-md px-1.5 py-1 text-xs font-medium text-sea transition-colors outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring"
          >
            {hrefLabel}
            <ChevronRightIcon className="size-3.5" aria-hidden />
          </Link>
        )}
      </header>
      <div className="flex min-h-0 flex-1 flex-col">{children}</div>
    </section>
  )
}

/** Shimmering placeholder rows shaped like a panel list. */
export function PanelSkeleton({ rows = 4, label = "Loading" }: { rows?: number; label?: string }) {
  return (
    <div role="status" aria-label={label} className="space-y-3">
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} className="flex items-center gap-3">
          <Skeleton className="size-8 shrink-0 rounded-lg" />
          <div className="flex-1 space-y-1.5">
            <Skeleton className="h-3.5 w-2/5" />
            <Skeleton className="h-3 w-3/5" />
          </div>
          <Skeleton className="h-3.5 w-14" />
        </div>
      ))}
    </div>
  )
}

/** Compact error with retry, sized for a panel. */
export function PanelError({ error, onRetry }: { error: unknown; onRetry?: () => void }) {
  return <ErrorState error={error} onRetry={onRetry} className="flex-1 py-8" />
}

/** Compact empty state, sized for a panel. */
export function PanelEmpty(props: React.ComponentProps<typeof EmptyState>) {
  return <EmptyState {...props} className={cn("flex-1 py-8", props.className)} />
}

/** Status word with its icon, so colour is never the only signal. */
export function StatusText({
  icon: Icon,
  label,
  className,
}: {
  icon: LucideIcon
  label: string
  className?: string
}) {
  return (
    <span className={cn("inline-flex items-center gap-1.5 text-xs font-medium whitespace-nowrap", className)}>
      <Icon className="size-3.5 shrink-0" aria-hidden />
      {label}
    </span>
  )
}

export interface BreakdownSegment {
  key: string
  label: string
  count: number
  icon: LucideIcon
  /** Tailwind background class for the bar. */
  bar: string
  /** Tailwind text class for the icon. */
  text: string
}

/** Stacked bar of counts by status, labelled directly with icon and count. */
export function StatusBreakdown({
  segments,
  total,
  noun,
}: {
  segments: BreakdownSegment[]
  total: number
  noun: string
}) {
  const shown = segments.filter((s) => s.count > 0)
  return (
    <div>
      <div
        role="img"
        aria-label={shown.map((s) => `${s.count} ${s.label.toLowerCase()}`).join(", ") || `No ${noun}`}
        className="flex h-2.5 gap-1 overflow-hidden rounded-full bg-white/[0.05]"
      >
        {shown.map((s) => (
          <span key={s.key} className={cn("h-full rounded-full", s.bar)} style={{ flexGrow: s.count }} />
        ))}
      </div>
      <ul className="mt-3 flex flex-wrap gap-x-4 gap-y-1.5 text-xs text-muted-foreground">
        {shown.map((s) => (
          <li key={s.key} className="inline-flex items-center gap-1.5">
            <s.icon className={cn("size-3.5", s.text)} aria-hidden />
            <span className="text-foreground tabular-nums">{s.count}</span> {s.label.toLowerCase()}
          </li>
        ))}
        <li>
          of <span className="text-foreground tabular-nums">{total}</span> {noun}
        </li>
      </ul>
    </div>
  )
}

/** A row link inside a panel list. */
export function RowLink({ href, children, className }: { href: string; children: React.ReactNode; className?: string }) {
  return (
    <Link
      href={href}
      className={cn(
        "-mx-2 flex items-center gap-3 rounded-xl px-2 py-2.5 transition-colors outline-none hover:bg-white/[0.04] focus-visible:ring-2 focus-visible:ring-ring",
        className
      )}
    >
      {children}
    </Link>
  )
}
