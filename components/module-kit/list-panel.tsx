import * as React from "react"

import { cn } from "@/lib/utils"

/** The large white surface a module's list (toolbar, content, pager) sits on. */
export const PANEL_CLASS = "flex flex-col gap-5 rounded-xl bg-card p-4 shadow-raised sm:p-5"

interface ListPanelProps {
  /** Accessible name for the region. */
  label: string
  toolbar?: React.ReactNode
  /** Usually the pagination. */
  footer?: React.ReactNode
  className?: string
  children: React.ReactNode
}

/** White panel holding a list's toolbar row, its content and a footer. */
export function ListPanel({ label, toolbar, footer, className, children }: ListPanelProps) {
  return (
    <section aria-label={label} className={cn(PANEL_CLASS, className)}>
      {toolbar}
      <div className="min-w-0">{children}</div>
      {footer && <footer className="border-t border-border pt-4">{footer}</footer>}
    </section>
  )
}

/**
 * The toolbar row: filters on the left (segmented status, selects), the
 * primary action on the right.
 */
export function ListToolbar({
  children,
  actions,
  className,
}: {
  children?: React.ReactNode
  actions?: React.ReactNode
  className?: string
}) {
  return (
    <div className={cn("flex flex-wrap items-center justify-between gap-3", className)}>
      <div className="flex min-w-0 flex-wrap items-center gap-2">{children}</div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </div>
  )
}

/** "12 vehicles" — the live count under a list's toolbar. */
export function ListCount({
  value,
  singular,
  plural,
}: {
  /** `null` while loading. */
  value: number | null
  singular: string
  plural: string
}) {
  return (
    <p aria-live="polite" className="text-sm text-muted-foreground">
      <span className="font-medium text-foreground tabular-nums">{value ?? "–"}</span>{" "}
      {value === 1 ? singular : plural}
    </p>
  )
}
