"use client"

import Link from "next/link"
import { motion, useReducedMotion } from "framer-motion"
import type { LucideIcon } from "lucide-react"

import { cn } from "@/lib/utils"
import type { AttentionSignal, AttentionTone } from "../attention-signals"
import type { NavItem } from "../nav-config"
import type { Count } from "../use-module-counts"
import { RailTooltip } from "./rail-tooltip"

const BADGE_TONE: Record<AttentionTone, string> = {
  alarm: "bg-alarm/10 text-alarm",
  bronze: "bg-caution/12 text-caution",
}
const DOT_TONE: Record<AttentionTone, string> = {
  alarm: "bg-alarm",
  bronze: "bg-caution",
}
const TEXT_TONE: Record<AttentionTone, string> = {
  alarm: "text-alarm",
  bronze: "text-caution",
}

/**
 * One sidebar row: a small icon and a label. Shared by module links and the
 * utility rows at the foot (website, collapse, log out).
 */
export const SIDEBAR_ROW =
  "group relative flex h-10 items-center gap-2.5 rounded-full text-sm outline-none transition-colors focus-visible:ring-4 focus-visible:ring-ring/25 motion-reduce:transition-none"
/** Row padding: a full row, or a round icon button in the collapsed rail. */
export const SIDEBAR_ROW_SHAPE = { full: "pr-3 pl-1.5", rail: "mx-auto size-10 justify-center" } as const
const ROW_IDLE = "text-muted-foreground hover:bg-overlay/[0.035] hover:text-foreground"

/** The icon's round plate: dark on the active row, bare otherwise. */
export function RowIcon({ icon: Icon, active = false }: Readonly<{ icon: LucideIcon; active?: boolean }>) {
  return (
    <span
      className={cn(
        "relative grid size-8 shrink-0 place-items-center rounded-full transition-colors motion-reduce:transition-none",
        active ? "bg-primary text-primary-foreground" : "text-muted-foreground group-hover:text-foreground"
      )}
    >
      <Icon className="size-4" aria-hidden />
    </span>
  )
}

interface NavLinkProps {
  item: NavItem
  active: boolean
  rail: boolean
  count?: Count
  signal?: AttentionSignal
  /** Shared-layout id for the sliding active pill. */
  layoutId: string
  onNavigate?: () => void
}

/**
 * One sidebar module: icon, label, live count and an attention badge. The
 * active module is a white pill with its icon in a dark circle; in the rail
 * it's an icon with a status dot and a tooltip.
 */
export function NavLink({ item, active, rail, count, signal, layoutId, onNavigate }: Readonly<NavLinkProps>) {
  const reduceMotion = useReducedMotion()

  return (
    <RailTooltip enabled={rail} content={<RailLabel item={item} count={count} signal={signal} />}>
      <Link
        href={item.href}
        onClick={onNavigate}
        aria-current={active ? "page" : undefined}
        aria-label={rail ? item.label : undefined}
        className={cn(SIDEBAR_ROW, rail ? SIDEBAR_ROW_SHAPE.rail : SIDEBAR_ROW_SHAPE.full, active ? "font-medium text-foreground" : ROW_IDLE)}
      >
        {active && (
          <motion.span
            layoutId={layoutId}
            aria-hidden
            className="absolute inset-0 rounded-full bg-card shadow-float"
            transition={reduceMotion ? { duration: 0 } : { type: "spring", stiffness: 420, damping: 36 }}
          />
        )}
        <span className="relative">
          <RowIcon icon={item.icon} active={active} />
          {rail && signal && (
            <span aria-hidden className={cn("absolute top-0 right-0 size-2 rounded-full ring-2 ring-sidebar", DOT_TONE[signal.tone])} />
          )}
        </span>
        {!rail && (
          <>
            <span className="relative flex-1 truncate">{item.label}</span>
            {signal && <AttentionBadge signal={signal} />}
            <NavCount count={count} />
          </>
        )}
        {signal && <span className="sr-only">, {signal.label}</span>}
      </Link>
    </RailTooltip>
  )
}

function AttentionBadge({ signal }: Readonly<{ signal: AttentionSignal }>) {
  return (
    <span
      aria-hidden
      title={signal.label}
      className={cn("relative grid h-5 min-w-5 place-items-center rounded-full px-1.5 text-[11px] font-semibold tabular-nums", BADGE_TONE[signal.tone])}
    >
      {signal.count}
    </span>
  )
}

/** Live record count beside a nav item; a faint pulse while it loads. */
function NavCount({ count }: Readonly<{ count: Count }>) {
  if (count === undefined) return null
  if (count === null) {
    return <span className="relative h-3 w-5 animate-pulse rounded-full bg-overlay/[0.06] motion-reduce:animate-none" aria-hidden />
  }
  return (
    <span className="relative min-w-5 text-right text-xs font-normal text-muted-foreground tabular-nums">
      {count.toLocaleString("en-SG")}
    </span>
  )
}

function RailLabel({ item, count, signal }: Readonly<Pick<NavLinkProps, "item" | "count" | "signal">>) {
  return (
    <span className="flex flex-col gap-0.5">
      <span className="flex items-center gap-2">
        {item.label}
        {typeof count === "number" && <span className="text-muted-foreground tabular-nums">{count.toLocaleString("en-SG")}</span>}
      </span>
      {signal && <span className={cn("font-normal", TEXT_TONE[signal.tone])}>{signal.label}</span>}
    </span>
  )
}
