"use client"

import { cn } from "@/lib/utils"
import { useAuth } from "@/src/hooks/use-auth"
import { launcherGroupsForRole } from "./nav-config"
import { LauncherTile } from "./launcher-tile"
import { useModuleCounts } from "./use-module-counts"

interface LauncherGridProps {
  /** "launcher" for the dashboard, "switcher" for the quick-switch dialog. */
  variant?: "launcher" | "switcher"
  onNavigate?: () => void
}

/**
 * Every module the user can open, grouped by what it is for. On the dashboard
 * each group is a row with its name on the left, so the tiles line up in
 * columns down the page; on phones the name sits above an app-style grid.
 */
export function LauncherGrid({ variant = "launcher", onNavigate }: LauncherGridProps) {
  const { user } = useAuth()
  const { counts } = useModuleCounts()
  const groups = launcherGroupsForRole(user?.role)
  const isLauncher = variant === "launcher"

  return (
    <nav
      aria-label="Modules"
      className={cn(isLauncher ? "divide-y divide-border" : "space-y-5")}
    >
      {groups.map((group) => (
        <section
          key={group.id}
          aria-labelledby={`module-group-${group.id}`}
          className={cn(
            isLauncher &&
              "grid gap-3 py-5 first:pt-0 last:pb-0 lg:grid-cols-[10rem_1fr] lg:gap-6 lg:py-6"
          )}
        >
          <h2
            id={`module-group-${group.id}`}
            className={cn(
              "text-sm font-semibold text-muted-foreground",
              isLauncher ? "lg:pt-3" : "mb-2.5"
            )}
          >
            {group.label}
          </h2>
          <div
            className={cn(
              "grid grid-cols-3 gap-3",
              isLauncher ? "sm:grid-cols-2 xl:grid-cols-3" : "sm:grid-cols-4"
            )}
          >
            {group.items.map((item) => (
              <LauncherTile
                key={item.href}
                item={item}
                variant={variant}
                onNavigate={onNavigate}
                count={item.countKey ? counts[item.countKey] : undefined}
              />
            ))}
          </div>
        </section>
      ))}
    </nav>
  )
}
