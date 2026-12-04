import * as React from "react"
import Link from "next/link"
import { ArrowLeftIcon, type LucideIcon } from "lucide-react"

import { Button } from "@/components/ui/button"
import { EmptyState, ErrorState, LoadingState } from "@/components/shared/data-states"
import { getApiErrorStatus } from "@/src/lib/api/errors"

/** "← Vehicles" above a detail page's title. */
export function BackLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <Link
      href={href}
      className="inline-flex w-fit items-center gap-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground"
    >
      <ArrowLeftIcon aria-hidden className="size-3.5" />
      {children}
    </Link>
  )
}

interface Message {
  title: string
  description: string
}

interface DetailFallbackProps {
  /** Where the back link and the "Back to …" button go. */
  listHref: string
  /** The list's name, e.g. "Vehicles". */
  listLabel: string
  isLoading: boolean
  error: unknown
  onRetry: () => void
  loadingLabel: string
  icon: LucideIcon
  /** Copy for a 404 (deleted or never existed). */
  notFound: Message
  /** Copy for a 403 (another branch's record). */
  forbidden: Message
}

function FallbackBody(props: DetailFallbackProps) {
  if (props.isLoading) return <LoadingState label={props.loadingLabel} />

  const status = getApiErrorStatus(props.error)
  if (status !== 404 && status !== 403) {
    return <ErrorState error={props.error} onRetry={props.onRetry} />
  }

  const message = status === 404 ? props.notFound : props.forbidden
  return (
    <EmptyState
      icon={props.icon}
      title={message.title}
      description={message.description}
      action={
        <Button size="sm" variant="outline" render={<Link href={props.listHref} />}>
          Back to {props.listLabel.toLowerCase()}
        </Button>
      }
    />
  )
}

/**
 * What a detail page shows before its record is ready: a loader, a friendly
 * not-found / no-access state, or the error with a retry.
 */
export function DetailFallback(props: DetailFallbackProps) {
  return (
    <div className="flex flex-col gap-6">
      <BackLink href={props.listHref}>{props.listLabel}</BackLink>
      <FallbackBody {...props} />
    </div>
  )
}

/** Hairline between groups of detail rows. */
export function DetailDivider() {
  return <div aria-hidden className="h-px bg-border" />
}

/** Free-text notes under a details list. */
export function DetailNotes({
  label = "Notes",
  children,
}: {
  label?: string
  children: React.ReactNode
}) {
  return (
    <div className="mt-5 rounded-lg bg-hull-raised p-4">
      <p className="text-xs text-muted-foreground">{label}</p>
      <p className="mt-1 text-sm whitespace-pre-wrap">{children}</p>
    </div>
  )
}
