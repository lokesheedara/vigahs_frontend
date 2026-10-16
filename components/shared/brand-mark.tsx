import Image from "next/image"

import logo from "@/public/logo.png"
import { cn } from "@/lib/utils"

interface BrandMarkProps {
  /** "default" sits on app surfaces; "ink" sits on the navy chart panels. */
  tone?: "default" | "ink"
  /** Seal size in px. */
  size?: number
  /** Hide the "Technologies" line, e.g. in tight headers. */
  compact?: boolean
  className?: string
}

/** The Vigahs seal with the company name set beside it. */
export function BrandMark({ tone = "default", size = 36, compact, className }: BrandMarkProps) {
  return (
    <span className={cn("flex items-center gap-2.5", className)}>
      <Image
        src={logo}
        alt=""
        width={size}
        height={size}
        priority
        className={cn(
          "shrink-0 rounded-full bg-white object-contain",
          tone === "ink" ? "ring-2 ring-white/15" : "ring-1 ring-border"
        )}
        style={{ width: size, height: size }}
      />
      <span className="flex flex-col leading-none">
        <span
          className={cn(
            "font-heading text-[0.9375rem] font-semibold",
            tone === "ink" ? "text-white" : "text-foreground"
          )}
        >
          Vigahs
        </span>
        {!compact && (
          <span
            className={cn(
              "mt-1 text-[0.6875rem]",
              tone === "ink" ? "text-white/60" : "text-muted-foreground"
            )}
          >
            Technologies
          </span>
        )}
      </span>
    </span>
  )
}
