"use client"

import { SearchIcon } from "lucide-react"

import { cn } from "@/lib/utils"
import { Kbd } from "@/components/command/kbd"
import { useCommandPaletteStore } from "../command-palette/palette-store"
import { useModKeyLabel } from "../command-palette/use-mod-key"

/** Floating search pill in the top bar; opens the ⌘K palette. */
export function SearchPill({ className }: Readonly<{ className?: string }>) {
  const setOpen = useCommandPaletteStore((s) => s.setOpen)
  const mod = useModKeyLabel()

  return (
    <button
      type="button"
      onClick={() => setOpen(true)}
      aria-label="Search modules and actions"
      aria-keyshortcuts="Meta+K Control+K"
      className={cn(
        "group flex h-11 min-w-0 items-center gap-2.5 rounded-full bg-card pr-2 pl-4 text-sm text-muted-foreground shadow-raised outline-none transition-[color,box-shadow] hover:text-foreground hover:shadow-float focus-visible:ring-4 focus-visible:ring-ring/25 motion-reduce:transition-none",
        className
      )}
    >
      <SearchIcon className="size-[18px] shrink-0" aria-hidden />
      <span className="flex-1 truncate text-left">Search</span>
      <span className="hidden items-center gap-1 sm:flex" aria-hidden>
        <Kbd>{mod}</Kbd>
        <Kbd>K</Kbd>
      </span>
    </button>
  )
}
