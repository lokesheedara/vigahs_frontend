import * as React from "react"
import { TrendingDownIcon, TrendingUpIcon, type LucideIcon } from "lucide-react"

import { cn } from "@/lib/utils"
import { Card } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"

interface StatCardProps {
  label: string
  value: React.ReactNode
  icon?: LucideIcon
  hint?: React.ReactNode
  loading?: boolean
  className?: string
  /** Accent color for the icon chip and the card's brand wash. */
  accent?: "primary" | "sky" | "emerald" | "amber" | "violet"
  /** Optional delta chip, e.g. `{ direction: "up", value: "2.8%" }`. */
  trend?: { direction: "up" | "down"; value: React.ReactNode }
}

const ACCENTS: Record<NonNullable<StatCardProps["accent"]>, string> = {
  primary: "bg-primary/10 text-primary ring-primary/20",
  sky: "bg-sky-500/12 text-sky-600 ring-sky-500/20 dark:text-sky-300",
  emerald: "bg-emerald-500/12 text-emerald-600 ring-emerald-500/20 dark:text-emerald-300",
  amber: "bg-amber-500/15 text-amber-600 ring-amber-500/20 dark:text-amber-300",
  violet: "bg-violet-500/12 text-violet-600 ring-violet-500/20 dark:text-violet-300",
}

export function StatCard({
  label,
  value,
  icon: Icon,
  hint,
  loading,
  className,
  accent = "primary",
  trend,
}: StatCardProps) {
  return (
    <Card
      className={cn(
        "brand-panel gap-0 transition-[transform,box-shadow] duration-200 hover:-translate-y-0.5 hover:brand-ring",
        className
      )}
    >
      <div className="flex items-start justify-between gap-3 px-(--card-spacing)">
        <div className="min-w-0 space-y-2">
          <p className="text-sm font-medium text-muted-foreground">{label}</p>
          {loading ? (
            <Skeleton className="h-8 w-16" />
          ) : (
            <div className="flex items-baseline gap-2">
              <p className="font-heading text-3xl font-semibold tracking-tight tabular-nums">
                {value}
              </p>
              {trend && (
                <span
                  className={cn(
                    "inline-flex items-center gap-0.5 rounded-full px-1.5 py-0.5 text-xs font-medium",
                    trend.direction === "up"
                      ? "bg-emerald-500/12 text-emerald-600 dark:text-emerald-300"
                      : "bg-destructive/12 text-destructive"
                  )}
                >
                  {trend.direction === "up" ? (
                    <TrendingUpIcon className="size-3" />
                  ) : (
                    <TrendingDownIcon className="size-3" />
                  )}
                  {trend.value}
                </span>
              )}
            </div>
          )}
          {hint && !loading && (
            <p className="text-xs text-muted-foreground">{hint}</p>
          )}
        </div>
        {Icon && (
          <span
            className={cn(
              "flex size-10 shrink-0 items-center justify-center rounded-xl ring-1",
              ACCENTS[accent]
            )}
          >
            <Icon className="size-5" />
          </span>
        )}
      </div>
    </Card>
  )
}
