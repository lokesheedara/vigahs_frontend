"use client"

import * as React from "react"
import { PlusIcon } from "lucide-react"
import { toast } from "sonner"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardFooter } from "@/components/ui/card"
import { ErrorState } from "@/components/shared/data-states"
import { DeleteInventoryDialog } from "@/components/inventories/delete-inventory-dialog"
import {
  InventoryFilters,
  type InventoryFiltersValue,
} from "@/components/inventories/inventory-filters"
import { InventoryFormDialog } from "@/components/inventories/inventory-form-dialog"
import { InventoryPagination } from "@/components/inventories/inventory-pagination"
import { InventoryTable } from "@/components/inventories/inventory-table"
import { useBranches } from "@/src/hooks/use-branches"
import { useCurrentUser } from "@/src/hooks/use-current-user"
import { useInventoryTypes } from "@/src/hooks/use-inventory-types"
import { useDeleteInventoryItem, useInventoryItems } from "@/src/hooks/use-inventories"
import { getApiErrorMessage } from "@/src/lib/api/errors"
import { isRootAdmin } from "@/src/lib/auth/roles"
import { typeNameLookup } from "@/src/lib/format"
import type { InventoryItem, InventoryItemListParams } from "@/src/types/inventory"

const DEFAULT_PAGE_SIZE = 20

const emptyFilters: InventoryFiltersValue = {
  inventoryTypeId: undefined,
  branchId: undefined,
  activeOnly: false,
}

/**
 * The inventory list: filters, paginated table, and the register / edit / delete
 * dialogs. ROOT_ADMIN can filter and register across every branch; a branch ADMIN
 * is scoped server-side to their own and never sees a branch control.
 */
export function InventoryManager() {
  const { data: user } = useCurrentUser()
  const isRoot = isRootAdmin(user)

  // Only ROOT_ADMIN needs branches (for the filter + the register selector).
  const { data: branches = [], isLoading: branchesLoading } = useBranches(isRoot)

  // All types (including inactive ones) so existing items' types still resolve to
  // a name in the table.
  const allTypesQuery = useInventoryTypes(false)
  // Only active types can be assigned to an item.
  const activeTypesQuery = useInventoryTypes(true)

  const [filters, setFilters] = React.useState<InventoryFiltersValue>(emptyFilters)
  const [page, setPage] = React.useState(1)
  const [pageSize, setPageSize] = React.useState(DEFAULT_PAGE_SIZE)
  const [registerOpen, setRegisterOpen] = React.useState(false)
  const [editTarget, setEditTarget] = React.useState<InventoryItem | null>(null)
  const [deleteTarget, setDeleteTarget] = React.useState<InventoryItem | null>(null)

  const listParams: InventoryItemListParams = {
    inventory_type_id: filters.inventoryTypeId,
    // The server ignores branch_id for branch admins, but we only ever set it
    // for root anyway.
    branch_id: isRoot ? filters.branchId : undefined,
    active_only: filters.activeOnly ? true : undefined,
    page,
    page_size: pageSize,
  }

  const itemsQuery = useInventoryItems(listParams)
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
  const handleFiltersChange = (next: InventoryFiltersValue) => {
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
  const pages = data?.pages ?? 0
  const currentPage = data?.page ?? page
  const currentPageSize = data?.page_size ?? pageSize
  const items = data?.items ?? []

  // Initial load (no cached page yet).
  const isInitialLoading = itemsQuery.isLoading
  const isError = itemsQuery.isError && !data

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <InventoryFilters
          value={filters}
          onChange={handleFiltersChange}
          inventoryTypes={allTypesQuery.data ?? []}
          inventoryTypesLoading={allTypesQuery.isLoading}
          showBranchFilter={isRoot}
          branches={branches}
          branchesLoading={branchesLoading}
        />
        <Button onClick={() => setRegisterOpen(true)}>
          <PlusIcon />
          Register item
        </Button>
      </div>

      <Card>
        <CardContent className="px-0">
          {isError ? (
            <ErrorState
              error={itemsQuery.error}
              onRetry={() => itemsQuery.refetch()}
              className="border-0 bg-transparent"
            />
          ) : (
            <InventoryTable
              items={items}
              isLoading={isInitialLoading}
              typeName={typeName}
              onEdit={(item) => setEditTarget(item)}
              onDelete={(item) => setDeleteTarget(item)}
            />
          )}
        </CardContent>
        {!isError && total > 0 && (
          <CardFooter>
            <div className="w-full">
              <InventoryPagination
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

      <InventoryFormDialog
        open={registerOpen}
        onOpenChange={setRegisterOpen}
        inventoryTypes={activeTypesQuery.data ?? []}
        inventoryTypesLoading={activeTypesQuery.isLoading}
        showBranchSelector={isRoot}
        branches={branches}
        branchesLoading={branchesLoading}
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
