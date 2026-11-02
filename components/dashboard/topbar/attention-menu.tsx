"use client"

import { useRouter } from "next/navigation"
import { BellIcon, CheckIcon } from "lucide-react"

import { cn } from "@/lib/utils"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { useAuth } from "@/src/hooks/use-auth"
import type { AttentionSignal, AttentionTone } from "../attention-signals"
import { navItemsForRole, type NavItem } from "../nav-config"
import { useWatchScans } from "../use-watch-scans"
import { ROUND_BUTTON } from "./round-button"

const COUNT_TONE: Record<AttentionTone, string> = {
  alarm: "bg-alarm",
  bronze: "bg-caution",
}
const PLATE_TONE: Record<AttentionTone, string> = {
  alarm: "bg-alarm/10 [&_svg]:text-alarm",
  bronze: "bg-caution/12 [&_svg]:text-caution",
}

interface AttentionEntry {
  item: NavItem
  signal: AttentionSignal
}

/** Modules with something to look at now (inspections due, low stock), for the user's role. */
function useAttentionEntries(): AttentionEntry[] {
  const { user } = useAuth()
  const { signals } = useWatchScans()
  return navItemsForRole(user?.role).flatMap((item) => {
    const signal = item.attentionKey ? signals[item.attentionKey] : undefined
    return signal ? [{ item, signal }] : []
  })
}

/**
 * Bell in the top bar: a count of things that need attention across the
 * branch scope, opening a short list that links to each module.
 */
export function AttentionMenu() {
  const router = useRouter()
  const entries = useAttentionEntries()
  const total = entries.reduce((sum, entry) => sum + entry.signal.count, 0)
  const tone: AttentionTone = entries.some((entry) => entry.signal.tone === "alarm") ? "alarm" : "bronze"
  const label = total > 0 ? `Needs attention: ${total} items` : "Needs attention: all clear"

  return (
    <DropdownMenu>
      <DropdownMenuTrigger aria-label={label} title="Needs attention" className={ROUND_BUTTON}>
        <BellIcon aria-hidden />
        {total > 0 && (
          <span
            aria-hidden
            className={cn(
              "absolute -top-1 -right-1 grid h-5 min-w-5 place-items-center rounded-full px-1 text-[10px] font-semibold text-white tabular-nums ring-2 ring-background",
              COUNT_TONE[tone]
            )}
          >
            {total > 99 ? "99+" : total}
          </span>
        )}
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-80">
        <DropdownMenuGroup>
          <DropdownMenuLabel>Needs attention</DropdownMenuLabel>
          {entries.length === 0 && <AllClear />}
          {entries.map(({ item, signal }) => (
            <DropdownMenuItem key={item.href} onClick={() => router.push(item.href)} className="items-start">
              <span className={cn("grid size-8 shrink-0 place-items-center rounded-full", PLATE_TONE[signal.tone])}>
                <item.icon />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-foreground">{item.label}</span>
                <span className="block text-xs text-muted-foreground">{signal.label}</span>
              </span>
            </DropdownMenuItem>
          ))}
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

function AllClear() {
  return (
    <div className="flex items-center gap-2.5 px-2.5 py-3 text-sm text-muted-foreground">
      <span className="grid size-8 place-items-center rounded-full bg-ok/10 text-ok">
        <CheckIcon className="size-4" aria-hidden />
      </span>
      All clear. No inspections due or stock running low.
    </div>
  )
}
