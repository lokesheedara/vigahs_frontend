"use client"

import * as React from "react"
import { PlusIcon } from "lucide-react"
import { toast } from "sonner"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardFooter } from "@/components/ui/card"
import { ErrorState } from "@/components/shared/data-states"
import { DeletePettyCashDialog } from "@/components/petty-cash/delete-petty-cash-dialog"
import { PettyCashBalanceCards } from "@/components/petty-cash/petty-cash-balance-cards"
import {
  emptyPettyCashFilters,
  PettyCashFilters,
  type PettyCashFiltersValue,
} from "@/components/petty-cash/petty-cash-filters"
import { PettyCashFormDialog } from "@/components/petty-cash/petty-cash-form-dialog"
import { PettyCashPagination } from "@/components/petty-cash/petty-cash-pagination"
import { PettyCashTable } from "@/components/petty-cash/petty-cash-table"
import { useBranches } from "@/src/hooks/use-branches"
import { useCurrentUser } from "@/src/hooks/use-current-user"
import { useDebouncedValue } from "@/src/hooks/use-debounced-value"
import {
  useDeletePettyCashEntry,
  usePettyCashBalance,
  usePettyCashEntries,
} from "@/src/hooks/use-petty-cash"
import { getApiErrorMessage } from "@/src/lib/api/errors"
import { isRootAdmin } from "@/src/lib/auth/roles"
import { normalizeCategory } from "@/src/lib/petty-cash/format"
import type {
  PettyCashBalanceParams,
  PettyCashEntry,
  PettyCashEntryListParams,
} from "@/src/types/petty-cash"

const DEFAULT_PAGE_SIZE = 20

/**
 * The petty cash ledger: balance summary, filters, paginated table, and the
 * record / correct / delete dialogs. ROOT_ADMIN can filter and post across every
 * branch; a branch ADMIN is scoped server-side to their own and never sees a
 * branch control.
 */
export function PettyCashManager() {
  const { data: user } = useCurrentUser()
  const isRoot = isRootAdmin(user)

  // Only ROOT_ADMIN needs branches (for the filter, the record selector, and to
  // name the rows in the per-branch balance breakdown).
  const { data: branches = [], isLoading: branchesLoading } = useBranches(isRoot)

  const [filters, setFilters] = React.useState<PettyCashFiltersValue>(
    emptyPettyCashFilters,
  )
  const [page, setPage] = React.useState(1)
  const [pageSize, setPageSize] = React.useState(DEFAULT_PAGE_SIZE)
  const [recordOpen, setRecordOpen] = React.useState(false)
  const [editTarget, setEditTarget] = React.useState<PettyCashEntry | null>(null)
  const [deleteTarget, setDeleteTarget] = React.useState<PettyCashEntry | null>(null)

  // Category is free text, so the query waits until typing settles; the input
  // itself stays on the immediate value.
  const debouncedCategory = useDebouncedValue(normalizeCategory(filters.category))

  // The server ignores branch_id for branch admins, but we only ever set it for
  // root anyway.
  const branchId = isRoot ? filters.branchId : undefined

  const listParams: PettyCashEntryListParams = {
    entry_type: filters.entryType,
    category: debouncedCategory || undefined,
    branch_id: branchId,
    date_from: filters.dateFrom || undefined,
    date_to: filters.dateTo || undefined,
    page,
    page_size: pageSize,
  }

  // The balance endpoint takes the branch and the date window, but not the
  // direction or category — the totals it returns are always credits vs debits.
  const balanceParams: PettyCashBalanceParams = {
    branch_id: branchId,
    date_from: filters.dateFrom || undefined,
    date_to: filters.dateTo || undefined,
  }

  const entriesQuery = usePettyCashEntries(listParams)
  const balanceQuery = usePettyCashBalance(balanceParams)
  const data = entriesQuery.data

  const deleteEntry = useDeletePettyCashEntry({
    onSuccess: () => {
      toast.success("Petty cash entry deleted")
      setDeleteTarget(null)
    },
    onError: (error) => {
      toast.error(getApiErrorMessage(error, "Could not delete the entry."))
      setDeleteTarget(null)
    },
  })

  // Changing a filter or the page size should return to the first page.
  const handleFiltersChange = (next: PettyCashFiltersValue) => {
    setFilters(next)
    setPage(1)
  }

  const handlePageSizeChange = (next: number) => {
    setPageSize(next)
    setPage(1)
  }

  const branchName = React.useMemo(() => {
    const byId = new Map(branches.map((branch) => [branch.id, branch.name]))
    return (id: string) => byId.get(id)
  }, [branches])

  const total = data?.total ?? 0
  const pages = data?.pages ?? 0
  const currentPage = data?.page ?? page
  const currentPageSize = data?.page_size ?? pageSize
  const entries = data?.items ?? []

  // Initial load (no cached page yet).
  const isInitialLoading = entriesQuery.isLoading
  const isError = entriesQuery.isError && !data

  return (
    <div className="flex flex-col gap-6">
      <PettyCashBalanceCards
        balances={balanceQuery.data}
        isLoading={balanceQuery.isLoading}
        error={balanceQuery.error}
        onRetry={() => balanceQuery.refetch()}
        hasDateWindow={Boolean(filters.dateFrom || filters.dateTo)}
        branchName={branchName}
      />

      <div className="flex flex-col gap-4">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <PettyCashFilters
            value={filters}
            onChange={handleFiltersChange}
            showBranchFilter={isRoot}
            branches={branches}
            branchesLoading={branchesLoading}
          />
          <Button onClick={() => setRecordOpen(true)}>
            <PlusIcon />
            Record movement
          </Button>
        </div>

        <Card>
          <CardContent className="px-0">
            {isError ? (
              <ErrorState
                error={entriesQuery.error}
                onRetry={() => entriesQuery.refetch()}
                className="border-0 bg-transparent"
              />
            ) : (
              <PettyCashTable
                entries={entries}
                isLoading={isInitialLoading}
                showBranch={isRoot}
                branchName={branchName}
                onEdit={(entry) => setEditTarget(entry)}
                onDelete={(entry) => setDeleteTarget(entry)}
              />
            )}
          </CardContent>
          {!isError && total > 0 && (
            <CardFooter>
              <div className="w-full">
                <PettyCashPagination
                  page={currentPage}
                  pages={pages}
                  total={total}
                  pageSize={currentPageSize}
                  onPageChange={setPage}
                  onPageSizeChange={handlePageSizeChange}
                  disabled={isInitialLoading}
                />
              </div>
            </CardFooter>
          )}
        </Card>
      </div>

      <PettyCashFormDialog
        open={recordOpen}
        onOpenChange={setRecordOpen}
        showBranchSelector={isRoot}
        branches={branches}
        branchesLoading={branchesLoading}
      />

      <PettyCashFormDialog
        open={editTarget !== null}
        onOpenChange={(open) => {
          if (!open) setEditTarget(null)
        }}
        entry={editTarget ?? undefined}
        showBranchSelector={isRoot}
        branches={branches}
        branchesLoading={branchesLoading}
      />

      <DeletePettyCashDialog
        entry={deleteTarget}
        onOpenChange={(open) => {
          if (!open) setDeleteTarget(null)
        }}
        onConfirm={() => {
          if (deleteTarget) deleteEntry.mutate(deleteTarget.id)
        }}
        isDeleting={deleteEntry.isPending}
      />
    </div>
  )
}
