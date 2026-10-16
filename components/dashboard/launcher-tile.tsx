"use client"

import Link from "next/link"

import { cn } from "@/lib/utils"
import { Skeleton } from "@/components/ui/skeleton"
import type { NavItem } from "./nav-config"
import type { Count } from "./use-module-counts"

interface LauncherTileProps {
  item: NavItem
  /** Live record count; `undefined` hides it, `null` shows a skeleton. */
  count?: Count
  onNavigate?: () => void
  /**
   * "launcher": app-style icon tile on phones, a wide row tile from `sm` up.
   * "switcher": the compact icon tile used in the quick-switch dialog.
   */
  variant?: "launcher" | "switcher"
}

export function LauncherTile({ item, count, onNavigate, variant = "launcher" }: LauncherTileProps) {
  const Icon = item.icon
  const wide = variant === "launcher"

  return (
    <Link
      href={item.href}
      onClick={onNavigate}
      className={cn(
        "group relative flex rounded-xl border border-border bg-card shadow-raised outline-none",
        "transition-[border-color,box-shadow,background-color] duration-150",
        "hover:border-primary/35 hover:shadow-float active:bg-accent/40",
        "focus-visible:border-primary focus-visible:ring-3 focus-visible:ring-ring/30",
        // Phone: centred icon tile, like a home screen.
        "min-h-28 flex-col items-center justify-center gap-2.5 p-3 text-center",
        // Wider screens: icon, text and count in a row.
        wide && "sm:min-h-0 sm:flex-row sm:items-center sm:justify-start sm:gap-4 sm:p-4 sm:text-left"
      )}
    >
      <span
        className={cn(
          "flex size-11 shrink-0 items-center justify-center rounded-lg bg-accent text-primary ring-1 ring-primary/10",
          "transition-colors duration-150 group-hover:bg-primary group-hover:text-primary-foreground",
          wide && "sm:size-10"
        )}
      >
        <Icon className="size-5" strokeWidth={1.75} />
      </span>

      <span className={cn("min-w-0", wide && "sm:flex-1")}>
        <span className="block text-[0.8125rem] leading-tight font-semibold text-foreground sm:text-sm">
          {item.label}
        </span>
        {wide && item.description && (
          <span className="mt-1 hidden truncate text-[0.8125rem] text-muted-foreground sm:block">
            {item.description}
          </span>
        )}
      </span>

      {count === null && (
        <Skeleton
          className={cn(
            "absolute top-2 right-2 h-5 w-6 rounded-full",
            wide && "sm:static sm:h-6 sm:w-8 sm:rounded-md"
          )}
        />
      )}
      {typeof count === "number" && (
        <span
          className={cn(
            "absolute top-2 right-2 rounded-full bg-muted px-1.5 text-[0.6875rem] leading-5 font-medium text-muted-foreground tabular-nums",
            wide &&
              "sm:static sm:bg-transparent sm:px-0 sm:font-heading sm:text-xl sm:leading-none sm:font-semibold sm:text-foreground"
          )}
          aria-label={`${count} records`}
        >
          {count.toLocaleString("en-IN")}
        </span>
      )}
    </Link>
  )
}
