import * as React from "react"

import { cn } from "@/lib/utils"

export type ProgressTone = "accent" | "ok" | "caution" | "alarm" | "ink" | "muted"

const FILL: Record<ProgressTone, string> = {
  accent: "bg-sea",
  ok: "bg-ok",
  caution: "bg-caution",
  alarm: "bg-alarm",
  ink: "bg-primary",
  muted: "bg-mist",
}

const HEIGHT = { sm: "h-1.5", md: "h-2.5", lg: "h-3.5" } as const

interface HatchedProgressProps {
  /** 0–100. Values outside the range are clamped. */
  value: number
  tone?: ProgressTone
  /** Stripe the remaining part of the track, as in "7 days left" bars. */
  hatched?: boolean
  size?: keyof typeof HEIGHT
  /** Name the bar when no visible label is linked with `aria-labelledby`. */
  "aria-label"?: string
  "aria-labelledby"?: string
  /** Spoken value, e.g. "4 of 10 tablets"; defaults to the percentage. */
  "aria-valuetext"?: string
  className?: string
}

/**
 * Rounded progress bar in the accent colour, optionally with a hatched
 * remainder. Backed by a visually hidden native `<progress>`.
 */
export function HatchedProgress({
  value,
  tone = "accent",
  hatched = false,
  size = "md",
  className,
  ...aria
}: Readonly<HatchedProgressProps>) {
  const pct = clampPercent(value)
  return (
    <div className={cn("relative w-full", className)}>
      {/* Native progress for assistive tech; the styled bar below is decorative. */}
      <progress className="sr-only" value={pct} max={100} {...aria} />
      <div
        aria-hidden
        className={cn("w-full overflow-hidden rounded-full", HEIGHT[size], hatched ? "hatched" : "bg-overlay/[0.06]")}
      >
        <div
          className={cn("h-full rounded-full transition-[width] duration-500 ease-out motion-reduce:transition-none", FILL[tone])}
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  )
}

export function clampPercent(value: number): number {
  return Math.max(0, Math.min(100, Math.round(value)))
}

/** Legacy tone names, mapped onto the progress tones. */
const METER_TONE: Record<NonNullable<MeterProps["tone"]>, ProgressTone> = {
  primary: "accent",
  emerald: "ok",
  amber: "caution",
  violet: "muted",
}

interface MeterProps {
  label: React.ReactNode
  /** 0–100. Values outside the range are clamped. */
  value: number
  /** Text shown on the right of the label row (defaults to `value%`). */
  valueLabel?: React.ReactNode
  /** Bar color. */
  tone?: "primary" | "emerald" | "amber" | "violet"
  /** Stripe the remaining part of the track. */
  hatched?: boolean
  className?: string
}

/**
 * Meter — a labelled progress bar: label and value above, HatchedProgress
 * below.
 */
export function Meter({
  label,
  value,
  valueLabel,
  tone = "primary",
  hatched,
  className,
}: Readonly<MeterProps>) {
  const labelId = React.useId()
  const pct = clampPercent(value)
  return (
    <div className={cn("space-y-2", className)}>
      <div className="flex items-center justify-between gap-3 text-sm">
        <span id={labelId} className="font-medium text-foreground/90">{label}</span>
        <span className="text-muted-foreground tabular-nums">
          {valueLabel ?? `${pct}%`}
        </span>
      </div>
      <HatchedProgress value={pct} tone={METER_TONE[tone]} hatched={hatched} aria-labelledby={labelId} />
    </div>
  )
}
