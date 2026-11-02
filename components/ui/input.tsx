import * as React from "react"
import { Input as InputPrimitive } from "@base-ui/react/input"

import { cn } from "@/lib/utils"

/**
 * Soft grey-filled field surface shared by Input, Textarea and the Select
 * trigger: no visible border at rest, a white fill and a quiet accent ring on
 * focus. The `dark:` classes keep the bordered look on the dark public site
 * (login), where the console theme is not applied.
 */
export const FIELD_SURFACE =
  "border border-transparent bg-overlay/[0.045] text-foreground transition-[background-color,border-color,box-shadow] outline-none placeholder:text-muted-foreground/70 hover:bg-overlay/[0.065] focus-visible:border-ring/45 focus-visible:bg-card focus-visible:ring-4 focus-visible:ring-ring/12 aria-invalid:border-destructive/60 aria-invalid:ring-4 aria-invalid:ring-destructive/12 dark:border-input dark:bg-abyss-deep/60 dark:focus-visible:border-ring dark:focus-visible:bg-abyss-deep/80 dark:focus-visible:ring-ring/30 dark:rounded-xl"

/** Pill text field. */
function Input({ className, type, ...props }: React.ComponentProps<"input">) {
  return (
    <InputPrimitive
      type={type}
      data-slot="input"
      className={cn(
        FIELD_SURFACE,
        "h-10 w-full min-w-0 rounded-full px-4 py-1 text-base file:inline-flex file:h-6 file:border-0 file:bg-transparent file:text-sm file:font-medium file:text-foreground disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50 md:text-sm",
        className
      )}
      {...props}
    />
  )
}

export { Input }
