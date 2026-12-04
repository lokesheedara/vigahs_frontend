import * as React from "react"

import { ErrorState, LoadingState } from "@/components/shared/data-states"

interface QueryState {
  isLoading: boolean
  isError: boolean
  error: unknown
  refetch: () => unknown
}

/**
 * The loading → error → empty → content ladder for a panel fed by one query,
 * so panels never nest ternaries.
 */
export function QueryBody({
  query,
  isEmpty,
  empty,
  loadingLabel,
  children,
}: Readonly<{
  query: QueryState
  isEmpty: boolean
  /** Shown when the query succeeded with nothing to list. */
  empty: React.ReactNode
  loadingLabel?: string
  children: React.ReactNode
}>) {
  if (query.isLoading) return <LoadingState label={loadingLabel} className="py-10" />
  if (query.isError) {
    return <ErrorState error={query.error} onRetry={() => query.refetch()} className="m-4" />
  }
  return <>{isEmpty ? empty : children}</>
}
