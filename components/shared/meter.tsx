import * as React from "react"

import { cn } from "@/lib/utils"

interface MeterProps {
  label: React.ReactNode
  /** 0–100. Values outside the range are clamped. */
  value: number
  /** Text shown on the right of the label row (defaults to `value%`). */
  valueLabel?: React.ReactNode
  /** Bar color. */
  tone?: "primary" | "emerald" | "amber" | "violet"
  className?: string
}

const TONES: Record<NonNullable<MeterProps["tone"]>, string> = {
  primary: "bg-primary",
  emerald: "bg-emerald-500",
  amber: "bg-amber-500",
  violet: "bg-violet-500",
}

/**
 * Meter — a labelled progress bar used for the dashboard "at a glance" panels,
 * echoing the reference dashboard's KPI/performance meters.
 */
export function Meter({
  label,
  value,
  valueLabel,
  tone = "primary",
  className,
}: MeterProps) {
  const pct = Math.max(0, Math.min(100, Math.round(value)))
  return (
    <div className={cn("space-y-2", className)}>
      <div className="flex items-center justify-between gap-3 text-sm">
        <span className="font-medium text-foreground">{label}</span>
        <span className="tabular-nums text-muted-foreground">
          {valueLabel ?? `${pct}%`}
        </span>
      </div>
      <div
        className="h-2 w-full overflow-hidden rounded-full bg-muted"
        role="progressbar"
        aria-valuenow={pct}
        aria-valuemin={0}
        aria-valuemax={100}
      >
        <div
          className={cn(
            "h-full rounded-full transition-[width] duration-500 ease-out",
            TONES[tone]
          )}
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  )
}
