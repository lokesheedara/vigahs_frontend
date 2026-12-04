import * as React from "react"
import type { LucideIcon } from "lucide-react"

import { cn } from "@/lib/utils"
import { Skeleton } from "@/components/ui/skeleton"
import { ArrowLink } from "@/components/shared/arrow-link"
import { HatchedProgress, type ProgressTone } from "@/components/shared/meter"
import { TILE_CLASS } from "@/components/shared/tile"

/** Grid that lays out item tiles: one column on phones, up to three. */
export const TILE_GRID = "grid gap-4 sm:grid-cols-2 xl:grid-cols-3"

const TILE_LAYOUT = "flex w-full flex-col gap-4"

/** Small label-over-value fact in a tile's footer. */
export function TileFact({ label, children }: Readonly<{ label: string; children: React.ReactNode }>) {
  return (
    <div className="min-w-0">
      <dt className="text-xs text-muted-foreground">{label}</dt>
      <dd className="mt-1 truncate text-[0.8125rem] font-medium text-foreground">{children}</dd>
    </div>
  )
}

/** "Label … caption" over a hatched progress bar, as on the reference cards. */
export function ProgressLine({
  value,
  label,
  caption,
  tone = "accent",
}: Readonly<{
  /** 0–100; clamped. */
  value: number
  label: string
  caption?: string
  tone?: ProgressTone
}>) {
  const labelId = React.useId()
  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between gap-3 text-xs">
        <span id={labelId} className="font-medium text-foreground">
          {label}
        </span>
        {caption && <span className="text-muted-foreground">{caption}</span>}
      </div>
      <HatchedProgress value={value} tone={tone} hatched aria-labelledby={labelId} aria-valuetext={caption} />
    </div>
  )
}

/** The square icon badge at the top-left of a tile. */
export function TileIcon({ icon: Icon }: Readonly<{ icon: LucideIcon }>) {
  return (
    <span className="flex size-10 shrink-0 items-center justify-center rounded-md bg-card text-sea shadow-raised">
      <Icon aria-hidden className="size-[1.125rem]" strokeWidth={1.75} />
    </span>
  )
}

interface ItemTileProps {
  icon: LucideIcon
  title: React.ReactNode
  subtitle?: React.ReactNode
  /** Status chip in the top-right corner. */
  status?: React.ReactNode
  /** Footer facts (`TileFact`s). */
  facts?: React.ReactNode
  /** Middle slot, usually a `ProgressLine`. */
  children?: React.ReactNode
  /** Buttons next to the ↗ link, e.g. a "…" menu. */
  actions?: React.ReactNode
  href: string
  openLabel: string
  /** Dimmed, e.g. an inactive record. */
  muted?: boolean
}

/** A record as a soft grey tile: icon, name, status, progress and facts. */
export function ItemTile({
  icon,
  title,
  subtitle,
  status,
  facts,
  children,
  actions,
  href,
  openLabel,
  muted,
}: Readonly<ItemTileProps>) {
  return (
    <article className={cn(TILE_CLASS, TILE_LAYOUT, muted && "opacity-70")}>
      <header className="flex items-start gap-3">
        <TileIcon icon={icon} />
        <div className="min-w-0 flex-1">
          <h3 className="truncate text-[0.9375rem] font-medium text-foreground">{title}</h3>
          {subtitle && <p className="truncate text-xs text-muted-foreground">{subtitle}</p>}
        </div>
        {status}
      </header>
      {children}
      <footer className="mt-auto flex items-end justify-between gap-3">
        <dl className="grid min-w-0 flex-1 grid-cols-2 gap-3">{facts}</dl>
        <div className="flex shrink-0 items-center gap-1">
          {actions}
          <ArrowLink href={href} label={openLabel} />
        </div>
      </footer>
    </article>
  )
}

/** Placeholder tiles while a grid loads. */
export function TileGridSkeleton({ count = 6 }: Readonly<{ count?: number }>) {
  return (
    <div className={TILE_GRID} aria-hidden>
      {Array.from({ length: count }, (_, index) => (
        <div key={index} className={cn(TILE_CLASS, TILE_LAYOUT)}>
          <div className="flex items-center gap-3">
            <Skeleton className="size-10 rounded-md" />
            <div className="flex-1 space-y-2">
              <Skeleton className="h-4 w-32" />
              <Skeleton className="h-3 w-20" />
            </div>
          </div>
          <Skeleton className="h-3 w-full rounded-full" />
          <Skeleton className="h-8 w-40" />
        </div>
      ))}
    </div>
  )
}
