import { cn } from "@/lib/utils"

/** Soft grey rounded tile for list rows and cards inside a white panel. */
export const TILE_CLASS = "rounded-lg bg-hull-raised p-4"

const TILE_INTERACTIVE =
  "cursor-pointer outline-none transition-[background-color,box-shadow] hover:bg-overlay/[0.05] focus-visible:ring-4 focus-visible:ring-ring/25 motion-reduce:transition-none"

/** The chosen tile: an accent outline on a white fill. */
const TILE_SELECTED = "bg-card ring-2 ring-sea/45 hover:bg-card"

/**
 * Class names for a list tile. `interactive` adds hover/focus styles for a
 * clickable row; `selected` adds the accent outline. Pair `selected` with
 * `aria-selected`/`aria-current` on the element.
 */
export function tileClassName({
  selected = false,
  interactive = false,
  className,
}: { selected?: boolean; interactive?: boolean; className?: string } = {}): string {
  return cn(TILE_CLASS, interactive && TILE_INTERACTIVE, selected && TILE_SELECTED, className)
}
