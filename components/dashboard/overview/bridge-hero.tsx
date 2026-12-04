"use client"

import * as React from "react"
import Link from "next/link"
import { Building2, CircleCheck, TriangleAlert } from "lucide-react"

import { cn } from "@/lib/utils"
import { Skeleton } from "@/components/ui/skeleton"
import type { Count } from "@/components/dashboard/use-module-counts"
import { CountUp } from "./count-up"
import type { SingaporeToday } from "./use-singapore-today"

export interface HeroFigure {
  label: string
  /** `number` once loaded, `null` while loading, `undefined` if it failed. */
  value: Count
  format?: (value: number) => string
  /** Exact value for assistive tech, e.g. the full money amount. */
  srLabel?: string
  detail?: React.ReactNode
  href: string
}

export type WatchState =
  | { status: "loading" }
  | { status: "unknown" }
  | { status: "clear" }
  | { status: "attention"; count: number }

interface BridgeHeroProps {
  name: string
  today: SingaporeToday | null
  /** One line on what this overview covers. */
  scope: React.ReactNode
  figures: HeroFigure[]
  watch: WatchState
  /** Which branch this overview is for, shown beside the date. */
  branchLabel?: React.ReactNode
}

/**
 * The "bridge": greeting, today at the yard, and the live operational band.
 * Same language as the public site's Live yard page.
 */
export function BridgeHero({ name, today, scope, figures, watch, branchLabel }: BridgeHeroProps) {
  const firstName = name.trim().split(/\s+/)[0] || "there"

  return (
    <section
      aria-labelledby="bridge-title"
      className="relative isolate overflow-hidden rounded-3xl border border-white/[0.08] bg-[linear-gradient(180deg,color-mix(in_oklab,var(--p-hull-raised)_78%,transparent),color-mix(in_oklab,var(--p-hull)_55%,transparent))] shadow-float backdrop-blur-md"
    >
      {/* Engineering grid and caustic light behind the content. */}
      <div aria-hidden className="blueprint-grid pointer-events-none absolute inset-0 -z-10 opacity-80" />
      <div
        aria-hidden
        className="pointer-events-none absolute -top-32 -right-24 -z-10 size-[28rem] rounded-full bg-sea/20 blur-3xl"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute -bottom-40 -left-20 -z-10 size-[22rem] rounded-full bg-bronze/10 blur-3xl"
      />
      <span
        aria-hidden
        className="pointer-events-none absolute inset-x-10 top-0 h-px bg-gradient-to-r from-transparent via-white/25 to-transparent"
      />

      <div className="px-5 pt-6 pb-5 sm:px-8 sm:pt-8">
        <div className="flex flex-wrap items-center gap-3">
          <p className="inline-flex items-center gap-3 rounded-full border border-white/[0.08] bg-abyss-deep/60 py-1.5 pr-4 pl-3 text-sm backdrop-blur-md">
            <span className="inline-flex items-center gap-2 font-medium text-ok">
              <span className="live-dot inline-block size-2 rounded-full bg-ok" aria-hidden />
              Live
            </span>
            <span className="h-4 w-px bg-white/10" aria-hidden />
            <span className="text-muted-foreground">
              Singapore{" "}
              {today ? (
                <time dateTime={today.iso} className="text-foreground">
                  {today.label}
                </time>
              ) : (
                <span className="inline-block h-3 w-28 animate-pulse rounded bg-white/10 align-middle" />
              )}
            </span>
          </p>
          {branchLabel && (
            <p className="inline-flex items-center gap-2 rounded-full border border-bronze/30 bg-bronze/10 py-1.5 pr-4 pl-3 text-sm font-medium text-bronze backdrop-blur-md">
              <Building2 className="size-4" aria-hidden />
              {branchLabel}
            </p>
          )}
          <WatchChip watch={watch} />
        </div>

        <h1
          id="bridge-title"
          className="mt-6 font-display text-[1.6rem] leading-[1.1] font-semibold tracking-tight break-words text-foreground sm:text-4xl lg:text-[2.75rem]"
        >
          {today ? today.greeting : "Welcome back"}, {firstName}
        </h1>
        <p className="mt-3 max-w-2xl text-[0.9375rem] leading-relaxed text-muted-foreground">{scope}</p>
      </div>

      <ul aria-label="Key figures" className="grid grid-cols-2 border-t border-white/[0.08] bg-abyss-deep/30 lg:grid-cols-4">
        {figures.map((figure, i) => (
          <Figure key={figure.label} figure={figure} index={i} />
        ))}
      </ul>
    </section>
  )
}

function Figure({ figure, index }: { figure: HeroFigure; index: number }) {
  const { label, value, format, srLabel, detail, href } = figure
  return (
    <li
      className={cn(
        "relative min-w-0 border-white/[0.08]",
        index % 2 === 1 && "border-l",
        index >= 2 && "border-t lg:border-t-0",
        index === 2 && "lg:border-l"
      )}
    >
      <Link
        href={href}
        className="group flex h-full flex-col gap-1 px-5 py-5 transition-colors outline-none hover:bg-white/[0.03] focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset sm:px-8 sm:py-6"
      >
        <span className="text-xs text-muted-foreground transition-colors group-hover:text-foreground sm:text-sm">
          {label}
        </span>
        <div className="order-first">
          {value === null ? (
            <Skeleton className="my-1.5 h-8 w-20 sm:h-9" />
          ) : value === undefined ? (
            <span className="block text-3xl font-medium text-muted-foreground sm:text-4xl" title="Couldn’t load">
              —<span className="sr-only">Couldn’t load</span>
            </span>
          ) : (
            <CountUp
              value={value}
              format={format}
              label={srLabel}
              className="block truncate text-[1.75rem] leading-tight font-medium text-sea [text-shadow:0_0_24px_color-mix(in_oklab,var(--p-sea)_35%,transparent)] sm:text-4xl"
            />
          )}
        </div>
        {detail && <span className="truncate text-xs text-muted-foreground/80">{detail}</span>}
      </Link>
    </li>
  )
}

function WatchChip({ watch }: { watch: WatchState }) {
  if (watch.status === "loading" || watch.status === "unknown") return null
  const clear = watch.status === "clear"
  return (
    <a
      href="#watch-list"
      className={cn(
        "inline-flex items-center gap-2 rounded-full border py-1.5 pr-4 pl-3 text-sm font-medium backdrop-blur-md transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring",
        clear
          ? "border-ok/25 bg-ok/10 text-ok hover:bg-ok/15"
          : "border-bronze/30 bg-bronze/10 text-bronze hover:bg-bronze/15"
      )}
    >
      {clear ? <CircleCheck className="size-4" aria-hidden /> : <TriangleAlert className="size-4" aria-hidden />}
      {clear
        ? "Fleet and stock all clear"
        : `${watch.count} ${watch.count === 1 ? "item needs" : "items need"} attention`}
    </a>
  )
}
