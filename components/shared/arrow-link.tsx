import Link from "next/link"
import { ArrowUpRightIcon } from "lucide-react"

import { cn } from "@/lib/utils"

/** Round white "↗" link for the corner of a card or tile: opens the record. */
export function ArrowLink({
  href,
  label,
  className,
}: Readonly<{
  href: string
  /** Accessible name, e.g. "Open Metformin". */
  label: string
  className?: string
}>) {
  return (
    <Link
      href={href}
      aria-label={label}
      className={cn(
        "grid size-10 shrink-0 place-items-center rounded-full bg-card text-foreground shadow-raised outline-none transition-[background-color,box-shadow] hover:bg-overlay/[0.03] hover:shadow-float focus-visible:ring-4 focus-visible:ring-ring/25 motion-reduce:transition-none",
        className
      )}
    >
      <ArrowUpRightIcon className="size-4" aria-hidden />
    </Link>
  )
}
