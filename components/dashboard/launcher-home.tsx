"use client"

import * as React from "react"

import { cn } from "@/lib/utils"
import { Skeleton } from "@/components/ui/skeleton"
import { ChartContours } from "@/components/shared/chart-contours"
import { PageStagger } from "@/components/shared/page-stagger"
import { useBranch } from "@/src/hooks/use-branches"
import { isRootAdmin } from "@/src/lib/auth/roles"
import { formatMoney } from "@/src/lib/format"
import { isNegativeAmount } from "@/src/lib/petty-cash/format"
import type { User } from "@/src/types/auth"
import { LauncherGrid } from "./launcher-grid"
import { useModuleCounts, type Count } from "./use-module-counts"

function greeting(date: Date) {
  const h = date.getHours()
  return h < 12 ? "Good morning" : h < 17 ? "Good afternoon" : "Good evening"
}

interface FigureProps {
  label: string
  value: React.ReactNode
  hint?: React.ReactNode
  loading?: boolean
  tone?: "default" | "negative"
}

/** One headline number in the chart panel. */
function Figure({ label, value, hint, loading, tone = "default" }: FigureProps) {
  return (
    <div className="bg-ink-deep/75 px-4 py-4 sm:px-5">
      <dt className="text-[0.8125rem] text-white/65">{label}</dt>
      <dd className="mt-1.5">
        {loading ? (
          <Skeleton className="h-7 w-20 bg-white/10" />
        ) : (
          <span
            className={cn(
              "font-heading text-xl font-semibold tracking-tight whitespace-nowrap text-white tabular-nums sm:text-2xl",
              tone === "negative" && "text-red-300"
            )}
          >
            {value}
          </span>
        )}
        {hint && !loading && <span className="mt-1 block text-xs text-white/55">{hint}</span>}
      </dd>
    </div>
  )
}

const subscribeNever = () => () => {}

const shown = (count: Count) => (count === undefined ? "—" : (count ?? 0).toLocaleString("en-IN"))

/**
 * Top of `/dashboard`: the navy chart panel (greeting plus the four numbers an
 * owner checks first), then every module grouped by purpose. The role-specific
 * overview renders below this.
 */
export function LauncherHome({ user }: { user: User }) {
  const root = isRootAdmin(user)
  const branch = useBranch(root ? undefined : (user.branch_id ?? undefined))
  const { counts, activeEmployees, cash } = useModuleCounts()

  // Read the clock only on the client, so the greeting matches the viewer's
  // time and the server render never disagrees with hydration.
  const isClient = React.useSyncExternalStore(subscribeNever, () => true, () => false)
  const now = isClient ? new Date() : null

  const scope = root
    ? "Root administrator for every branch"
    : branch.data?.name
      ? `Branch administrator, ${branch.data.name}`
      : "Branch administrator"

  return (
    <PageStagger className="space-y-8">
      <section className="chart-panel relative isolate overflow-hidden rounded-2xl text-white shadow-float">
        <div className="chart-graticule absolute inset-0 -z-10" aria-hidden="true" />
        <ChartContours fade="left" className="absolute inset-y-0 right-0 -z-10 h-full w-full sm:w-[75%]" />

        <div className="px-5 pt-6 pb-5 sm:px-8 sm:pt-8 sm:pb-7">
          <p className="h-5 text-sm text-white/65">
            {now?.toLocaleDateString("en-IN", {
              weekday: "long",
              day: "numeric",
              month: "long",
              year: "numeric",
            })}
          </p>
          <h1 className="mt-2 font-heading text-[1.75rem] leading-tight font-semibold sm:text-4xl">
            {now ? greeting(now) : "Welcome"}, {user.full_name.split(" ")[0]}
          </h1>
          <p className="mt-2 text-sm text-white/70">{scope}</p>

          <dl className="mt-7 grid grid-cols-2 gap-px overflow-hidden rounded-xl bg-white/12 ring-1 ring-white/12 sm:mt-9 lg:grid-cols-4">
            <Figure
              label="Staff on roll"
              value={shown(activeEmployees)}
              hint={typeof counts.employees === "number" ? `of ${counts.employees} employees` : undefined}
              loading={activeEmployees === null}
            />
            <Figure
              label="Vehicles"
              value={shown(counts.vehicles)}
              hint="in the fleet register"
              loading={counts.vehicles === null}
            />
            <Figure
              label="Stock items"
              value={shown(counts.inventory)}
              hint="across inventory"
              loading={counts.inventory === null}
            />
            <Figure
              label="Petty cash on hand"
              value={cash.isError ? "—" : formatMoney(cash.onHand)}
              tone={isNegativeAmount(cash.onHand) ? "negative" : "default"}
              hint={
                cash.isError
                  ? undefined
                  : root
                    ? `across ${cash.branches} ${cash.branches === 1 ? "branch" : "branches"}`
                    : "in your branch float"
              }
              loading={cash.isLoading}
            />
          </dl>
        </div>
      </section>

      <LauncherGrid />
    </PageStagger>
  )
}
