import { Globe } from "lucide-react"

import { cn } from "@/lib/utils"
import { initials } from "@/src/lib/format"

export type BranchMarkTone = "company" | "branch" | "viewing"

const ACCENT_PLATE = "bg-sea/12 text-sea"

const TONE: Record<BranchMarkTone, string> = {
  company: ACCENT_PLATE,
  branch: ACCENT_PLATE,
  viewing: "bg-primary text-primary-foreground",
}

/** Round monogram for a branch (or a globe for the company view). */
export function BranchMark({ name, tone, className }: { name?: string; tone: BranchMarkTone; className?: string }) {
  return (
    <span
      aria-hidden
      className={cn(
        "grid size-8 shrink-0 place-items-center rounded-full font-display text-[11px] font-semibold tracking-wide",
        TONE[tone],
        className
      )}
    >
      {tone === "company" || !name ? <Globe className="size-4" /> : initials(name)}
    </span>
  )
}
