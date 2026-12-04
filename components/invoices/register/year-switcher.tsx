"use client"

import * as React from "react"
import { ChevronLeftIcon, ChevronRightIcon } from "lucide-react"

import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { stepYear, visibleYears, yearForKey } from "@/src/lib/invoice-register/years"

/** How many year segments fit before the list windows around the selection. */
const MAX_SEGMENTS = 5

interface YearSwitcherProps {
  /** Every selectable year, ascending. */
  years: number[]
  value: number
  onChange: (year: number) => void
}

/**
 * Prev/next arrows around a segmented list of years. The segments are a radio
 * group: one tab stop, arrow keys / Home / End move the selection.
 */
export function YearSwitcher({ years, value, onChange }: YearSwitcherProps) {
  const buttons = React.useRef(new Map<number, HTMLButtonElement>())
  const previous = stepYear(years, value, -1)
  const next = stepYear(years, value, 1)

  const select = (year: number, moveFocus: boolean) => {
    onChange(year)
    if (moveFocus) {
      // After the re-render, so a windowed-in segment exists to focus.
      requestAnimationFrame(() => buttons.current.get(year)?.focus())
    }
  }

  const handleKeyDown = (event: React.KeyboardEvent) => {
    const target = yearForKey(years, value, event.key)
    if (target === undefined) return
    event.preventDefault()
    select(target, true)
  }

  return (
    <div className="flex items-center gap-1">
      <Button
        variant="ghost"
        size="icon-sm"
        aria-label={previous ? `Previous year, ${previous}` : "No earlier year"}
        disabled={previous === undefined}
        onClick={() => previous !== undefined && select(previous, false)}
      >
        <ChevronLeftIcon />
      </Button>

      <div
        role="radiogroup"
        aria-label="Register year"
        className="inline-flex items-center gap-1 rounded-full bg-overlay/[0.05] p-1"
        onKeyDown={handleKeyDown}
      >
        {visibleYears(years, value, MAX_SEGMENTS).map((year) => {
          const selected = year === value
          return (
            <button
              key={year}
              ref={(node) => {
                if (node) buttons.current.set(year, node)
                else buttons.current.delete(year)
              }}
              type="button"
              role="radio"
              aria-checked={selected}
              tabIndex={selected ? 0 : -1}
              onClick={() => select(year, false)}
              className={cn(
                "h-8 rounded-full px-4 text-sm font-medium tabular-nums transition-[background-color,color,box-shadow] outline-none motion-reduce:transition-none",
                "focus-visible:ring-4 focus-visible:ring-ring/25",
                selected
                  ? "bg-card text-foreground shadow-raised"
                  : "text-muted-foreground hover:text-foreground",
              )}
            >
              {year}
            </button>
          )
        })}
      </div>

      <Button
        variant="ghost"
        size="icon-sm"
        aria-label={next ? `Next year, ${next}` : "No later year"}
        disabled={next === undefined}
        onClick={() => next !== undefined && select(next, false)}
      >
        <ChevronRightIcon />
      </Button>
    </div>
  )
}
