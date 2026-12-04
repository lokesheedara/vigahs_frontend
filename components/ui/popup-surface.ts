/**
 * Shared look for floating surfaces (menus, select lists, popovers): a white
 * card with a soft shadow, a faint hairline and a short scale/fade in.
 */
export const POPUP_SURFACE =
  "origin-[var(--transform-origin)] rounded-lg border border-overlay/[0.06] bg-popover text-popover-foreground shadow-overlay outline-none transition-[transform,opacity] duration-150 data-ending-style:scale-[0.98] data-ending-style:opacity-0 data-starting-style:scale-[0.98] data-starting-style:opacity-0 motion-reduce:transition-none"

/** Highlighted row inside a floating list. */
export const POPUP_ITEM_HIGHLIGHT = "data-highlighted:bg-overlay/[0.05] data-highlighted:text-foreground"
