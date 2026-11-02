"use client"

import * as React from "react"
import { Radio } from "@base-ui/react/radio"
import { RadioGroup } from "@base-ui/react/radio-group"

import { cn } from "@/lib/utils"

export interface SegmentOption<V extends string = string> {
  value: V
  label: React.ReactNode
  /** Small muted figure after the label, e.g. how many rows match. */
  count?: number
}

interface SegmentedControlProps<V extends string> {
  options: readonly SegmentOption<V>[]
  value: V
  onValueChange: (value: V) => void
  /** Accessible name of the group, e.g. "Status". */
  "aria-label": string
  className?: string
}

/**
 * Segmented filter pill ("All / Active / Paused / Completed"): a soft grey
 * track whose chosen segment is a white pill. A radio group underneath, so
 * arrow keys move the choice. Use it for filters; use Tabs when each choice
 * shows its own panel.
 */
export function SegmentedControl<V extends string>({
  options,
  value,
  onValueChange,
  "aria-label": ariaLabel,
  className,
}: Readonly<SegmentedControlProps<V>>) {
  return (
    <RadioGroup
      value={value}
      onValueChange={(next) => onValueChange(next as V)}
      aria-label={ariaLabel}
      className={cn("inline-flex w-fit max-w-full items-center gap-1 overflow-x-auto rounded-full bg-overlay/[0.05] p-1", className)}
    >
      {options.map((option) => (
        <Radio.Root
          key={option.value}
          value={option.value}
          className="inline-flex h-8 shrink-0 cursor-pointer items-center gap-1.5 rounded-full px-4 text-sm font-medium text-muted-foreground outline-none transition-[background-color,color,box-shadow] select-none hover:text-foreground focus-visible:ring-4 focus-visible:ring-ring/25 data-checked:bg-card data-checked:text-foreground data-checked:shadow-raised motion-reduce:transition-none"
        >
          {option.label}
          {option.count !== undefined && (
            <span className="text-xs text-muted-foreground tabular-nums">{option.count.toLocaleString("en-SG")}</span>
          )}
        </Radio.Root>
      ))}
    </RadioGroup>
  )
}
