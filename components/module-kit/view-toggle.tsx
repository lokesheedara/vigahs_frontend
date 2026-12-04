"use client"

import { LayoutGridIcon, ListIcon } from "lucide-react"

import { cn } from "@/lib/utils"

export type ViewMode = "grid" | "list"

const VIEW_OPTIONS = [
  { value: "grid", label: "Grid view", icon: LayoutGridIcon },
  { value: "list", label: "List view", icon: ListIcon },
] as const

const SEGMENT =
  "grid size-8 place-items-center rounded-full outline-none transition-[background-color,color,box-shadow] focus-visible:ring-4 focus-visible:ring-ring/25 motion-reduce:transition-none [&_svg]:size-4"

/**
 * Grid / list switch for pages that offer both a card grid and a table. Icon
 * toggle buttons on the same pill track as SegmentedControl.
 */
export function ViewToggle({
  value,
  onChange,
}: Readonly<{
  value: ViewMode
  onChange: (value: ViewMode) => void
}>) {
  return (
    <div role="group" aria-label="Layout" className="inline-flex items-center gap-1 rounded-full bg-overlay/[0.05] p-1">
      {VIEW_OPTIONS.map(({ value: mode, label, icon: Icon }) => {
        const pressed = value === mode
        return (
          <button
            key={mode}
            type="button"
            aria-label={label}
            title={label}
            aria-pressed={pressed}
            onClick={() => onChange(mode)}
            className={cn(
              SEGMENT,
              pressed ? "bg-card text-foreground shadow-raised" : "text-muted-foreground hover:text-foreground",
            )}
          >
            <Icon aria-hidden />
          </button>
        )
      })}
    </div>
  )
}
