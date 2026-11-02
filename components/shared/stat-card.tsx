import * as React from "react"
import { ArrowDownIcon, ArrowUpIcon, type LucideIcon } from "lucide-react"

import { cn } from "@/lib/utils"
import { Skeleton } from "@/components/ui/skeleton"

/** Colour of the small dot before a KPI caption ("• Moderate risk"). */
export type KpiTone = "default" | "accent" | "ok" | "caution" | "alarm"

const TONE_DOT: Record<KpiTone, string | null> = {
  default: null,
  accent: "bg-sea",
  ok: "bg-ok",
  caution: "bg-caution",
  alarm: "bg-alarm",
}

const VALUE_SIZE = {
  md: "text-[1.75rem]",
  lg: "text-[2.5rem]",
} as const

export interface KpiDelta {
  direction: "up" | "down"
  value: React.ReactNode
}

export interface KpiCardProps {
  label: React.ReactNode
  value: React.ReactNode
  /** Small muted icon before the label. */
  icon?: LucideIcon
  /** Small text at the bottom right: "Within 7 days", "1 recently added". */
  caption?: React.ReactNode
  /** Change shown before the caption, e.g. `{ direction: "up", value: "+4%" }`. */
  delta?: KpiDelta
  /** Adds a coloured dot before the caption; `alarm` also tints the figure. */
  tone?: KpiTone
  /** Top-right slot: a "…" menu or a round ↗ link (see ArrowLink). */
  action?: React.ReactNode
  loading?: boolean
  /** `lg` (default) for a KPI row; `md` for denser strips and long values. */
  size?: keyof typeof VALUE_SIZE
  /** Render the label/value as `<dt>`/`<dd>`, for use inside a `<dl>`. */
  asDescription?: boolean
  className?: string
}

/**
 * KPI card from the console reference: icon + label (+ action) on top, a big
 * regular-weight figure, and a small delta/caption at the bottom right.
 */
export function KpiCard({
  label,
  value,
  icon: Icon,
  caption,
  delta,
  tone = "default",
  action,
  loading,
  size = "lg",
  asDescription,
  className,
}: Readonly<KpiCardProps>) {
  // Inside a <dl>, the card's direct children must be the <dt>/<dd> pair.
  const LabelTag = asDescription ? "dt" : "div"
  const ValueTag = asDescription ? "dd" : "div"

  return (
    <div className={cn("flex min-w-0 flex-col justify-between gap-5 rounded-xl bg-card p-5 shadow-raised", className)}>
      <LabelTag className="flex min-h-6 items-center gap-2 text-sm font-medium text-foreground/80">
        {Icon && <Icon className="size-4 shrink-0 text-muted-foreground" aria-hidden />}
        <span className="min-w-0 flex-1 truncate">{label}</span>
        {action}
      </LabelTag>
      <ValueTag className="flex flex-wrap items-end justify-between gap-x-3 gap-y-1">
        {loading ? (
          <Skeleton className="h-9 w-20" />
        ) : (
          <>
            <span
              className={cn(
                "min-w-0 truncate font-heading leading-none font-normal tracking-tight tabular-nums",
                VALUE_SIZE[size],
                tone === "alarm" ? "text-alarm" : "text-foreground"
              )}
            >
              {value}
            </span>
            <KpiCaption caption={caption} delta={delta} tone={tone} />
          </>
        )}
      </ValueTag>
    </div>
  )
}

function KpiCaption({ caption, delta, tone }: Readonly<Pick<KpiCardProps, "caption" | "delta" | "tone">>) {
  const dot = TONE_DOT[tone ?? "default"]
  if (!caption && !delta && !dot) return null
  const DeltaIcon = delta?.direction === "down" ? ArrowDownIcon : ArrowUpIcon
  return (
    <span className="flex items-center gap-1.5 pb-0.5 text-xs text-muted-foreground">
      {dot && <span aria-hidden className={cn("size-1.5 shrink-0 rounded-full", dot)} />}
      {delta && (
        <span className="inline-flex items-center gap-0.5 font-medium text-foreground">
          <DeltaIcon className="size-3" aria-label={delta.direction === "down" ? "Down" : "Up"} />
          {delta.value}
        </span>
      )}
      {caption}
    </span>
  )
}

interface StatCardProps {
  label: string
  value: React.ReactNode
  icon?: LucideIcon
  hint?: React.ReactNode
  loading?: boolean
  className?: string
  /** Kept for compatibility; KPI cards use one calm icon colour. */
  accent?: "primary" | "sky" | "emerald" | "amber" | "violet"
  /** Optional delta, e.g. `{ direction: "up", value: "2.8%" }`. */
  trend?: KpiDelta
}

/** Compatibility wrapper: a StatCard is now a KpiCard. */
export function StatCard({ label, value, icon, hint, loading, className, trend }: Readonly<StatCardProps>) {
  return (
    <KpiCard
      label={label}
      value={value}
      icon={icon}
      caption={hint}
      delta={trend}
      loading={loading}
      className={className}
    />
  )
}
