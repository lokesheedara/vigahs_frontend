import * as React from "react"

import { cn } from "@/lib/utils"

interface PageHeaderProps {
  title: string
  description?: React.ReactNode
  /** Right-aligned actions (buttons, etc.) */
  actions?: React.ReactNode
  /** Optional slot rendered above the title, e.g. a back link or breadcrumb. */
  eyebrow?: React.ReactNode
  className?: string
}

/**
 * Calm page title: a large regular-weight heading with an optional line of
 * description, and the page's actions (usually one ink-black pill button)
 * on the right.
 */
export function PageHeader({
  title,
  description,
  actions,
  eyebrow,
  className,
}: PageHeaderProps) {
  return (
    <div
      className={cn(
        "flex flex-col gap-4 pb-2 sm:flex-row sm:items-center sm:justify-between",
        className
      )}
    >
      <div className="space-y-2">
        {eyebrow}
        <h1 className="font-display text-[1.75rem] leading-tight font-medium tracking-tight text-foreground sm:text-[2rem]">
          {title}
        </h1>
        {description && (
          <p className="max-w-2xl text-[0.9375rem] leading-relaxed text-pretty text-muted-foreground">{description}</p>
        )}
      </div>
      {actions && <div className="flex shrink-0 flex-wrap items-center gap-2 sm:justify-end">{actions}</div>}
    </div>
  )
}
