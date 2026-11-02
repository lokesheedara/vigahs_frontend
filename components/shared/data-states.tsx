import * as React from "react"
import { AlertTriangleIcon, InboxIcon, type LucideIcon } from "lucide-react"

import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Spinner } from "@/components/ui/spinner"
import { Skeleton } from "@/components/ui/skeleton"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { getApiErrorMessage } from "@/src/lib/api/errors"

/** Round white icon plate shown above an empty or error message. */
const STATE_ICON = "flex size-12 items-center justify-center rounded-full bg-card shadow-raised"

/** Centered inline spinner for loading regions. */
export function LoadingState({
  label = "Loading…",
  className,
}: {
  label?: string
  className?: string
}) {
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center gap-3 py-16 text-sm text-muted-foreground",
        className
      )}
    >
      <Spinner className="size-6" />
      <span>{label}</span>
    </div>
  )
}

/**
 * Skeleton table shown while a list loads — mirrors the real table's shape so
 * content shimmers into place instead of popping in after a spinner.
 */
export function TableSkeleton({
  columns = 4,
  rows = 6,
  headers,
}: {
  columns?: number
  rows?: number
  /** Optional column headers to render above the skeleton rows. */
  headers?: string[]
}) {
  const colCount = headers?.length ?? columns
  return (
    <Table>
      {headers && (
        <TableHeader>
          <TableRow>
            {headers.map((h, i) => (
              <TableHead key={i}>{h}</TableHead>
            ))}
          </TableRow>
        </TableHeader>
      )}
      <TableBody>
        {Array.from({ length: rows }).map((_, r) => (
          <TableRow key={r} className="hover:bg-transparent">
            {Array.from({ length: colCount }).map((_, c) => (
              <TableCell key={c}>
                <Skeleton
                  className={cn("h-4", c === 0 ? "w-40" : "w-24", "max-w-full")}
                />
              </TableCell>
            ))}
          </TableRow>
        ))}
      </TableBody>
    </Table>
  )
}

/** Friendly error panel with an optional retry action. */
export function ErrorState({
  error,
  onRetry,
  className,
}: {
  error: unknown
  onRetry?: () => void
  className?: string
}) {
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center gap-3 rounded-xl bg-alarm/[0.04] px-6 py-14 text-center",
        className
      )}
    >
      <span className={cn(STATE_ICON, "text-alarm")}>
        <AlertTriangleIcon className="size-5" />
      </span>
      <div className="space-y-1">
        <p className="text-[0.9375rem] font-medium text-foreground">Something went wrong</p>
        <p className="max-w-sm text-sm text-muted-foreground">
          {getApiErrorMessage(error)}
        </p>
      </div>
      {onRetry && (
        <Button variant="outline" size="sm" onClick={onRetry}>
          Try again
        </Button>
      )}
    </div>
  )
}

/** Empty-state placeholder with an icon, message and optional call to action. */
export function EmptyState({
  icon: Icon = InboxIcon,
  title,
  description,
  action,
  className,
}: {
  icon?: LucideIcon
  title: string
  description?: React.ReactNode
  action?: React.ReactNode
  className?: string
}) {
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center gap-3 rounded-xl bg-overlay/[0.025] px-6 py-14 text-center",
        className
      )}
    >
      <span className={cn(STATE_ICON, "text-foreground")}>
        <Icon className="size-5" />
      </span>
      <div className="space-y-1">
        <p className="text-[0.9375rem] font-medium text-foreground">{title}</p>
        {description && (
          <p className="max-w-sm text-sm text-muted-foreground">{description}</p>
        )}
      </div>
      {action}
    </div>
  )
}
