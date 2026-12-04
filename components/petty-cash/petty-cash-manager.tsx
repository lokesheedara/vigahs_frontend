"use client"

import * as React from "react"
import { PlusIcon } from "lucide-react"
import { toast } from "sonner"

import { Button } from "@/components/ui/button"
import { ErrorState } from "@/components/shared/data-states"
import { ScopeLockChip } from "@/components/shared/scope-lock-chip"
import { ListPagination } from "@/components/module-kit/list-pagination"
import { ListCount, ListPanel, ListToolbar } from "@/components/module-kit/list-panel"
import { DeletePettyCashDialog } from "@/components/petty-cash/delete-petty-cash-dialog"
import { PettyCashBalanceCards } from "@/components/petty-cash/petty-cash-balance-cards"
import {
  emptyPettyCashFilters,
  MovementFilter,
  PettyCashFilters,
  type PettyCashFiltersValue,
} from "@/components/petty-cash/petty-cash-filters"
import { PettyCashFormDialog } from "@/components/petty-cash/petty-cash-form-dialog"
import { PettyCashTable } from "@/components/petty-cash/petty-cash-table"
import { useBranches } from "@/src/hooks/use-branches"
import { useBranchControls, resolveListBranchId } from "@/src/hooks/use-branch-controls"
import { useCreateIntent } from "@/src/hooks/use-create-intent"
import { useDebouncedValue } from "@/src/hooks/use-debounced-value"
import {
  useDeletePettyCashEntry,
  usePettyCashBalance,
  usePettyCashEntries,
} from "@/src/hooks/use-petty-cash"
import { getApiErrorMessage } from "@/src/lib/api/errors"
import { normalizeCategory } from "@/src/lib/petty-cash/format"
import type {
  PettyCashBalanceParams,
  PettyCashEntry,
  PettyCashEntryListParams,
} from "@/src/types/petty-cash"

const DEFAULT_PAGE_SIZE = 20

/**
 * The petty cash page body: the balance hero and in/out cards, then the
 * ledger with its filters and pager, and the
 * record / correct / delete dialogs. ROOT_ADMIN can filter and post across every
 * branch; a branch ADMIN is scoped server-side to their own and never sees a
 * branch control.
 */
export function PettyCashManager() {
  const controls = useBranchControls()
  const { scope, lockedBranchId, showBranchControls } = controls
  const isRoot = scope.isRoot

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

  // Create requests from the command palette or the sidebar's quick create.
  useCreateIntent("petty-cash", () => setRecordOpen(true))

  // While locked to a branch, a branch filter chosen earlier no longer applies.
  const visibleFilters = showBranchControls ? filters : { ...filters, branchId: undefined }
  const lockedBranchName = branches.find((branch) => branch.id === lockedBranchId)?.name

  // Category is free text, so the query waits until typing settles; the input
  // itself stays on the immediate value.
  const debouncedCategory = useDebouncedValue(normalizeCategory(filters.category))

  // Pinned to the viewed branch while a root admin views as one; otherwise the
  // root-only filter applies. Branch admins are scoped by the server.
  const branchId = resolveListBranchId(controls, filters.branchId)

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

      <ListPanel
        label="Petty cash ledger"
        toolbar={
          <div className="flex flex-col gap-3">
            <ListToolbar
              actions={
                <Button onClick={() => setRecordOpen(true)}>
                  <PlusIcon />
                  Record movement
                </Button>
              }
            >
              <MovementFilter value={visibleFilters} onChange={handleFiltersChange} />
              {lockedBranchId && <ScopeLockChip branchName={lockedBranchName} />}
            </ListToolbar>
            <PettyCashFilters
              value={visibleFilters}
              onChange={handleFiltersChange}
              showBranchFilter={showBranchControls}
              branches={branches}
              branchesLoading={branchesLoading}
            />
          </div>
        }
        footer={
          !isError &&
          total > 0 && (
            <ListPagination
              page={data?.page ?? page}
              pages={data?.pages ?? 0}
              total={total}
              pageSize={data?.page_size ?? pageSize}
              onPageChange={setPage}
              onPageSizeChange={handlePageSizeChange}
              emptyLabel="No petty cash entries"
              disabled={isInitialLoading}
            />
          )
        }
      >
        {isError ? (
          <ErrorState error={entriesQuery.error} onRetry={() => entriesQuery.refetch()} />
        ) : (
          <div className="flex flex-col gap-4">
            <ListCount value={isInitialLoading ? null : total} singular="entry" plural="entries" />
            <PettyCashTable
              entries={data?.items ?? []}
              isLoading={isInitialLoading}
              showBranch={showBranchControls}
              branchName={branchName}
              onEdit={setEditTarget}
              onDelete={setDeleteTarget}
            />
          </div>
        )}
      </ListPanel>

      <PettyCashFormDialog
        open={recordOpen}
        onOpenChange={setRecordOpen}
        showBranchSelector={isRoot}
        branches={branches}
        branchesLoading={branchesLoading}
        lockedBranchId={lockedBranchId}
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
