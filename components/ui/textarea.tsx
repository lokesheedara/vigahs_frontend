import * as React from "react"

import { cn } from "@/lib/utils"
import { FIELD_SURFACE } from "./input"

/** Rounded multi-line field, same surface as Input. */
function Textarea({ className, ...props }: React.ComponentProps<"textarea">) {
  return (
    <textarea
      data-slot="textarea"
      className={cn(
        FIELD_SURFACE,
        "flex min-h-20 w-full min-w-0 rounded-lg px-4 py-3 text-base disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50 md:text-sm",
        className
      )}
      {...props}
    />
  )
}

export { Textarea }
