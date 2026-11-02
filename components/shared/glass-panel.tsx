import * as React from "react"

import { cn } from "@/lib/utils"
import { KpiCard, type KpiTone } from "./stat-card"

/** Surface class for the single-row filter toolbar above a table. */
export const TOOLBAR_CLASS =
  "flex flex-wrap items-end justify-between gap-3 rounded-xl bg-card p-4 shadow-raised"

interface GlassPanelProps extends Omit<React.ComponentProps<"section">, "title"> {
  /** Panel heading (Switzer, not display). */
  title?: React.ReactNode
  /** Right side of the header row: a count, a hint or an action. */
  meta?: React.ReactNode
  /** Remove body padding — for tables that run edge to edge. */
  flush?: boolean
}

/**
 * Clean white card (radius 24, soft shadow, no border) with an optional
 * header row. Use `flush` when the body is a table. The name is historical.
 */
export function GlassPanel({
  title,
  meta,
  flush,
  className,
  children,
  ...props
}: GlassPanelProps) {
  const hasHeader = Boolean(title || meta)
  return (
    <section
      className={cn(
        "overflow-hidden rounded-xl bg-card text-sm shadow-raised",
        className,
      )}
      {...props}
    >
      {hasHeader && (
        <div className="flex min-h-14 items-center justify-between gap-3 px-5 pt-4 pb-2">
          {title ? (
            <h2 className="font-heading text-[0.9375rem] font-medium text-foreground">
              {title}
            </h2>
          ) : (
            <span />
          )}
          {meta && <div className="text-sm text-muted-foreground">{meta}</div>}
        </div>
      )}
      <div className={cn(!flush && (hasHeader ? "px-5 pt-2 pb-5" : "p-5"))}>{children}</div>
    </section>
  )
}

/** "12 employees" style count for a panel header. */
export function PanelCount({
  value,
  singular,
  plural,
}: {
  value: number
  singular: string
  plural: string
}) {
  return (
    <span aria-live="polite">
      <span className="font-heading text-base font-medium tabular-nums text-foreground">
        {value}
      </span>{" "}
      {value === 1 ? singular : plural}
    </span>
  )
}

export interface Figure {
  label: string
  value: React.ReactNode
  /** Bronze (caution), ok and alarm add a status dot; sea and default stay plain. */
  tone?: "default" | "sea" | "bronze" | "ok" | "alarm"
  hint?: React.ReactNode
}

/** Figure tones as KPI caption dots; sea and default stay plain ink. */
const FIGURE_TONES: Record<NonNullable<Figure["tone"]>, KpiTone> = {
  default: "default",
  sea: "default",
  bronze: "caution",
  ok: "ok",
  alarm: "alarm",
}

/** A row of key facts as KPI cards: label on top, a large figure, hint below. */
export function FigureStrip({
  figures,
  className,
}: {
  figures: Figure[]
  className?: string
}) {
  return (
    <dl
      className={cn(
        "grid gap-4 sm:grid-cols-2 lg:grid-cols-[repeat(auto-fit,minmax(11rem,1fr))]",
        className,
      )}
    >
      {figures.map((figure) => (
        <KpiCard
          key={figure.label}
          asDescription
          size="md"
          label={figure.label}
          value={figure.value}
          caption={figure.hint}
          tone={FIGURE_TONES[figure.tone ?? "default"]}
        />
      ))}
    </dl>
  )
}

/** Label + value row for a details list inside a panel. */
export function DetailRow({
  label,
  children,
}: {
  label: string
  children: React.ReactNode
}) {
  return (
    <div className="flex items-start justify-between gap-4">
      <dt className="text-muted-foreground">{label}</dt>
      <dd className="text-right font-medium">{children}</dd>
    </div>
  )
}
