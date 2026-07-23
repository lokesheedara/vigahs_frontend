import * as React from "react"
import type { LucideIcon } from "lucide-react"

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
  /** Accent color for the icon chip. */
  accent?: "primary" | "sky" | "emerald" | "amber" | "violet"
}

const ACCENTS: Record<NonNullable<StatCardProps["accent"]>, string> = {
  primary: "bg-primary/10 text-primary",
  sky: "bg-sky-500/12 text-sky-600 dark:text-sky-300",
  emerald: "bg-emerald-500/12 text-emerald-600 dark:text-emerald-300",
  amber: "bg-amber-500/15 text-amber-600 dark:text-amber-300",
  violet: "bg-violet-500/12 text-violet-600 dark:text-violet-300",
}

export function StatCard({
  label,
  value,
  icon: Icon,
  hint,
  loading,
  className,
  accent = "primary",
}: StatCardProps) {
  return (
    <Card className={cn("gap-0", className)}>
      <div className="flex items-start justify-between gap-3 px-(--card-spacing)">
        <div className="min-w-0 space-y-2">
          <p className="text-sm font-medium text-muted-foreground">{label}</p>
          {loading ? (
            <Skeleton className="h-8 w-16" />
          ) : (
            <p className="font-heading text-3xl font-semibold tracking-tight tabular-nums">
              {value}
            </p>
          )}
          {hint && !loading && (
            <p className="text-xs text-muted-foreground">{hint}</p>
          )}
        </div>
        {Icon && (
          <span
            className={cn(
              "flex size-10 shrink-0 items-center justify-center rounded-xl",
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
