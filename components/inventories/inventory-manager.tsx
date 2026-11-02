"use client"

import * as React from "react"
import { Boxes, PlusIcon } from "lucide-react"
import { toast } from "sonner"

import { Button } from "@/components/ui/button"
import { EmptyState, ErrorState, TableSkeleton } from "@/components/shared/data-states"
import { ScopeLockChip } from "@/components/shared/scope-lock-chip"
import {
  AssetFilters,
  NO_ASSET_FILTERS,
  type AssetFiltersValue,
} from "@/components/module-kit/asset-filters"
import { KpiRow } from "@/components/module-kit/kpi-row"
import { TileGridSkeleton } from "@/components/module-kit/item-tile"
import { ListPagination } from "@/components/module-kit/list-pagination"
import { ListCount, ListPanel, ListToolbar } from "@/components/module-kit/list-panel"
import { ViewToggle, type ViewMode } from "@/components/module-kit/view-toggle"
import { useInventoryKpis } from "@/components/inventories/use-inventory-kpis"
import { DeleteInventoryDialog } from "@/components/inventories/delete-inventory-dialog"
import type { InventoryRowActions } from "@/components/inventories/inventory-actions-menu"
import { InventoryFormDialog } from "@/components/inventories/inventory-form-dialog"
import { InventoryGrid } from "@/components/inventories/inventory-grid"
import { INVENTORY_COLUMNS, InventoryTable } from "@/components/inventories/inventory-table"
import { useBranches } from "@/src/hooks/use-branches"
import { useBranchControls, resolveListBranchId } from "@/src/hooks/use-branch-controls"
import { useCreateIntent } from "@/src/hooks/use-create-intent"
import { useInventoryTypes } from "@/src/hooks/use-inventory-types"
import { useDeleteInventoryItem, useInventoryItems } from "@/src/hooks/use-inventories"
import { getApiErrorMessage } from "@/src/lib/api/errors"
import { typeNameLookup } from "@/src/lib/format"
import type { InventoryItem, InventoryItemListParams } from "@/src/types/inventory"

const DEFAULT_PAGE_SIZE = 20

interface InventoryResultsProps extends InventoryRowActions {
  view: ViewMode
  items: InventoryItem[]
  isLoading: boolean
  typeName: (inventoryTypeId: string) => string
}

/** Loading, empty, or the stock as cards or a table. */
function InventoryResults({ view, items, isLoading, typeName, ...actions }: InventoryResultsProps) {
  if (isLoading) {
    return view === "grid" ? <TileGridSkeleton /> : <TableSkeleton headers={INVENTORY_COLUMNS} />
  }
  if (items.length === 0) {
    return (
      <EmptyState
        icon={Boxes}
        title="No inventory items found"
        description="Try adjusting the filters, or register an item."
      />
    )
  }
  return view === "grid" ? (
    <InventoryGrid items={items} typeName={typeName} {...actions} />
  ) : (
    <InventoryTable items={items} typeName={typeName} {...actions} />
  )
}

/**
 * The inventory page body: KPI cards, then the stock (cards or table) with its
 * filters, and the register / edit / delete dialogs. ROOT_ADMIN can filter and
 * register across every branch; a branch ADMIN is scoped server-side to their
 * own and never sees a branch control.
 */
export function InventoryManager() {
  const controls = useBranchControls()
  const { scope, lockedBranchId, showBranchControls } = controls
  const isRoot = scope.isRoot

  // Only ROOT_ADMIN needs branches (for the filter + the register selector).
  const { data: branches = [], isLoading: branchesLoading } = useBranches(isRoot)

  // All types (including inactive ones) so existing items' types still
  // resolve to a name; only active types can be assigned to an item.
  const allTypesQuery = useInventoryTypes(false)
  const activeTypesQuery = useInventoryTypes(true)

  const [filters, setFilters] = React.useState<AssetFiltersValue>(NO_ASSET_FILTERS)
  const [page, setPage] = React.useState(1)
  const [pageSize, setPageSize] = React.useState(DEFAULT_PAGE_SIZE)
  const [view, setView] = React.useState<ViewMode>("grid")
  const [registerOpen, setRegisterOpen] = React.useState(false)
  const [editTarget, setEditTarget] = React.useState<InventoryItem | null>(null)
  const [deleteTarget, setDeleteTarget] = React.useState<InventoryItem | null>(null)

  // Create requests from the command palette or the sidebar's quick create.
  useCreateIntent("inventory", () => setRegisterOpen(true))

  // While locked to a branch, a branch filter chosen earlier no longer applies.
  const visibleFilters = showBranchControls ? filters : { ...filters, branchId: undefined }
  const lockedBranchName = branches.find((branch) => branch.id === lockedBranchId)?.name

  // Pinned to the viewed branch while a root admin views as one; otherwise
  // the root-only filter applies. Branch admins are scoped by the server.
  const branchId = resolveListBranchId(controls, filters.branchId)
  const listParams: InventoryItemListParams = {
    inventory_type_id: filters.typeId,
    branch_id: branchId,
    active_only: filters.activeOnly ? true : undefined,
    page,
    page_size: pageSize,
  }

  const itemsQuery = useInventoryItems(listParams)
  const kpis = useInventoryKpis(branchId)
  const data = itemsQuery.data

  const deleteItem = useDeleteInventoryItem({
    onSuccess: () => {
      toast.success("Inventory item deleted")
      setDeleteTarget(null)
    },
    onError: (error) => {
      toast.error(getApiErrorMessage(error, "Could not delete the item."))
      setDeleteTarget(null)
    },
  })

  // Changing a filter or the page size should return to the first page.
  const handleFiltersChange = (next: AssetFiltersValue) => {
    setFilters(next)
    setPage(1)
  }

  const handlePageSizeChange = (next: number) => {
    setPageSize(next)
    setPage(1)
  }

  const typeName = React.useMemo(
    () => typeNameLookup(allTypesQuery.data),
    [allTypesQuery.data],
  )

  const total = data?.total ?? 0
  const isInitialLoading = itemsQuery.isLoading
  const isError = itemsQuery.isError && !data
  const showPager = !isError && total > 0

  return (
    <div className="flex flex-col gap-6">
      <KpiRow label="Stock at a glance" items={kpis} />

      <ListPanel
        label="Inventory list"
        toolbar={
          <ListToolbar
            actions={
              <>
                <ViewToggle value={view} onChange={setView} />
                <Button onClick={() => setRegisterOpen(true)}>
                  <PlusIcon />
                  Register item
                </Button>
              </>
            }
          >
            {lockedBranchId && <ScopeLockChip branchName={lockedBranchName} />}
            <AssetFilters
              value={visibleFilters}
              onChange={handleFiltersChange}
              typeNoun="inventory type"
              types={allTypesQuery.data ?? []}
              typesLoading={allTypesQuery.isLoading}
              showBranchFilter={showBranchControls}
              branches={branches}
              branchesLoading={branchesLoading}
            />
          </ListToolbar>
        }
        footer={
          showPager && (
            <ListPagination
              page={data?.page ?? page}
              pages={data?.pages ?? 0}
              total={total}
              pageSize={data?.page_size ?? pageSize}
              onPageChange={setPage}
              onPageSizeChange={handlePageSizeChange}
              emptyLabel="No inventory items"
              disabled={isInitialLoading}
            />
          )
        }
      >
        {isError ? (
          <ErrorState error={itemsQuery.error} onRetry={() => itemsQuery.refetch()} />
        ) : (
          <div className="flex flex-col gap-4">
            <ListCount value={isInitialLoading ? null : total} singular="item" plural="items" />
            <InventoryResults
              view={view}
              items={data?.items ?? []}
              isLoading={isInitialLoading}
              typeName={typeName}
              onEdit={setEditTarget}
              onDelete={setDeleteTarget}
            />
          </div>
        )}
      </ListPanel>

      <InventoryFormDialog
        open={registerOpen}
        onOpenChange={setRegisterOpen}
        inventoryTypes={activeTypesQuery.data ?? []}
        inventoryTypesLoading={activeTypesQuery.isLoading}
        showBranchSelector={isRoot}
        branches={branches}
        branchesLoading={branchesLoading}
        lockedBranchId={lockedBranchId}
      />

      <InventoryFormDialog
        open={editTarget !== null}
        onOpenChange={(open) => {
          if (!open) setEditTarget(null)
        }}
        item={editTarget ?? undefined}
        inventoryTypes={activeTypesQuery.data ?? []}
        inventoryTypesLoading={activeTypesQuery.isLoading}
        showBranchSelector={isRoot}
        branches={branches}
        branchesLoading={branchesLoading}
      />

      <DeleteInventoryDialog
        item={deleteTarget}
        onOpenChange={(open) => {
          if (!open) setDeleteTarget(null)
        }}
        onConfirm={() => {
          if (deleteTarget) deleteItem.mutate(deleteTarget.id)
        }}
        isDeleting={deleteItem.isPending}
      />
    </div>
  )
}
