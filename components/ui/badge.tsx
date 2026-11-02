import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"

import { cn } from "@/lib/utils"

/** Coloured dot before a status chip's text; hidden when the chip has an icon. */
const DOT = "before:size-1.5 before:shrink-0 before:rounded-full before:content-[''] has-[svg]:before:hidden"
/** Status chips are small white pills that lift off grey tiles and white cards alike. */
const CHIP = "border-transparent bg-card text-foreground shadow-raised ring-1 ring-overlay/[0.05]"

/**
 * Small pills. The status variants (success, warning, destructive, info) are
 * dot chips: "• Active". `default`, `secondary` and `outline` are plain.
 */
const badgeVariants = cva(
  "inline-flex w-fit shrink-0 items-center justify-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium whitespace-nowrap transition-colors [&_svg]:pointer-events-none [&_svg:not([class*='size-'])]:size-3",
  {
    variants: {
      variant: {
        default: "border-transparent bg-primary text-primary-foreground",
        secondary: "border-transparent bg-overlay/[0.05] text-muted-foreground",
        outline: "border-overlay/10 text-foreground",
        success: cn(CHIP, DOT, "before:bg-ok"),
        warning: cn(CHIP, DOT, "before:bg-caution"),
        destructive: cn(CHIP, DOT, "before:bg-alarm"),
        info: cn(CHIP, DOT, "before:bg-sea"),
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
)

function Badge({
  className,
  variant,
  ...props
}: React.ComponentProps<"span"> & VariantProps<typeof badgeVariants>) {
  return (
    <span
      data-slot="badge"
      className={cn(badgeVariants({ variant, className }))}
      {...props}
    />
  )
}

export type StatusTone = "ok" | "caution" | "alarm" | "info" | "neutral"

const STATUS_VARIANT: Record<StatusTone, VariantProps<typeof badgeVariants>["variant"]> = {
  ok: "success",
  caution: "warning",
  alarm: "destructive",
  info: "info",
  neutral: "secondary",
}

/**
 * Status chip by meaning rather than variant: `<StatusChip tone="ok">Active</StatusChip>`
 * renders a white pill with a green dot. `neutral` is a quiet grey pill.
 */
function StatusChip({
  tone,
  ...props
}: Omit<React.ComponentProps<typeof Badge>, "variant"> & { tone: StatusTone }) {
  return <Badge variant={STATUS_VARIANT[tone]} {...props} />
}

export { Badge, StatusChip, badgeVariants }
