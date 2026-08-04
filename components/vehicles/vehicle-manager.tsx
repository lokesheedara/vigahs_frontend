"use client"

import * as React from "react"
import { PlusIcon } from "lucide-react"
import { toast } from "sonner"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardFooter } from "@/components/ui/card"
import { ErrorState } from "@/components/shared/data-states"
import { DeleteVehicleDialog } from "@/components/vehicles/delete-vehicle-dialog"
import { VehicleFilters, type VehicleFiltersValue } from "@/components/vehicles/vehicle-filters"
import { VehicleFormDialog } from "@/components/vehicles/vehicle-form-dialog"
import { VehiclePagination } from "@/components/vehicles/vehicle-pagination"
import { VehicleTable } from "@/components/vehicles/vehicle-table"
import { useBranches } from "@/src/hooks/use-branches"
import { useCurrentUser } from "@/src/hooks/use-current-user"
import { useVehicleTypes } from "@/src/hooks/use-vehicle-types"
import { useDeleteVehicle, useVehicles } from "@/src/hooks/use-vehicles"
import { getApiErrorMessage } from "@/src/lib/api/errors"
import { isRootAdmin } from "@/src/lib/auth/roles"
import { vehicleTypeNameLookup } from "@/src/lib/vehicles/format"
import type { Vehicle, VehicleListParams } from "@/src/types/vehicle"

const DEFAULT_PAGE_SIZE = 20

const emptyFilters: VehicleFiltersValue = {
  vehicleTypeId: undefined,
  branchId: undefined,
  activeOnly: false,
}

/**
 * The vehicle list: filters, paginated table, and the register / edit / delete
 * dialogs. ROOT_ADMIN can filter and register across every branch; a branch ADMIN
 * is scoped server-side to their own and never sees a branch control.
 */
export function VehicleManager() {
  const { data: user } = useCurrentUser()
  const isRoot = isRootAdmin(user)

  // Only ROOT_ADMIN needs branches (for the filter + the register selector).
  const { data: branches = [], isLoading: branchesLoading } = useBranches(isRoot)

  // All types (including inactive ones) so existing vehicles' types still
  // resolve to a name in the table.
  const allTypesQuery = useVehicleTypes(false)
  // Only active types can be assigned to a vehicle.
  const activeTypesQuery = useVehicleTypes(true)

  const [filters, setFilters] = React.useState<VehicleFiltersValue>(emptyFilters)
  const [page, setPage] = React.useState(1)
  const [pageSize, setPageSize] = React.useState(DEFAULT_PAGE_SIZE)
  const [registerOpen, setRegisterOpen] = React.useState(false)
  const [editTarget, setEditTarget] = React.useState<Vehicle | null>(null)
  const [deleteTarget, setDeleteTarget] = React.useState<Vehicle | null>(null)

  const listParams: VehicleListParams = {
    vehicle_type_id: filters.vehicleTypeId,
    // The server ignores branch_id for branch admins, but we only ever set it
    // for root anyway.
    branch_id: isRoot ? filters.branchId : undefined,
    active_only: filters.activeOnly ? true : undefined,
    page,
    page_size: pageSize,
  }

  const vehiclesQuery = useVehicles(listParams)
  const data = vehiclesQuery.data

  const deleteVehicle = useDeleteVehicle({
    onSuccess: () => {
      toast.success("Vehicle deleted")
      setDeleteTarget(null)
    },
    onError: (error) => {
      toast.error(getApiErrorMessage(error, "Could not delete the vehicle."))
      setDeleteTarget(null)
    },
  })

  // Changing a filter or the page size should return to the first page.
  const handleFiltersChange = (next: VehicleFiltersValue) => {
    setFilters(next)
    setPage(1)
  }

  const handlePageSizeChange = (next: number) => {
    setPageSize(next)
    setPage(1)
  }

  const typeName = React.useMemo(
    () => vehicleTypeNameLookup(allTypesQuery.data),
    [allTypesQuery.data],
  )

  const total = data?.total ?? 0
  const pages = data?.pages ?? 0
  const currentPage = data?.page ?? page
  const currentPageSize = data?.page_size ?? pageSize
  const vehicles = data?.items ?? []

  // Initial load (no cached page yet).
  const isInitialLoading = vehiclesQuery.isLoading
  const isError = vehiclesQuery.isError && !data

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <VehicleFilters
          value={filters}
          onChange={handleFiltersChange}
          vehicleTypes={allTypesQuery.data ?? []}
          vehicleTypesLoading={allTypesQuery.isLoading}
          showBranchFilter={isRoot}
          branches={branches}
          branchesLoading={branchesLoading}
        />
        <Button onClick={() => setRegisterOpen(true)}>
          <PlusIcon />
          Register vehicle
        </Button>
      </div>

      <Card>
        <CardContent className="px-0">
          {isError ? (
            <ErrorState
              error={vehiclesQuery.error}
              onRetry={() => vehiclesQuery.refetch()}
              className="border-0 bg-transparent"
            />
          ) : (
            <VehicleTable
              vehicles={vehicles}
              isLoading={isInitialLoading}
              typeName={typeName}
              onEdit={(vehicle) => setEditTarget(vehicle)}
              onDelete={(vehicle) => setDeleteTarget(vehicle)}
            />
          )}
        </CardContent>
        {!isError && total > 0 && (
          <CardFooter>
            <div className="w-full">
              <VehiclePagination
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

      <VehicleFormDialog
        open={registerOpen}
        onOpenChange={setRegisterOpen}
        vehicleTypes={activeTypesQuery.data ?? []}
        vehicleTypesLoading={activeTypesQuery.isLoading}
        showBranchSelector={isRoot}
        branches={branches}
        branchesLoading={branchesLoading}
      />

      <VehicleFormDialog
        open={editTarget !== null}
        onOpenChange={(open) => {
          if (!open) setEditTarget(null)
        }}
        vehicle={editTarget ?? undefined}
        vehicleTypes={activeTypesQuery.data ?? []}
        vehicleTypesLoading={activeTypesQuery.isLoading}
        showBranchSelector={isRoot}
        branches={branches}
        branchesLoading={branchesLoading}
      />

      <DeleteVehicleDialog
        vehicle={deleteTarget}
        onOpenChange={(open) => {
          if (!open) setDeleteTarget(null)
        }}
        onConfirm={() => {
          if (deleteTarget) deleteVehicle.mutate(deleteTarget.id)
        }}
        isDeleting={deleteVehicle.isPending}
      />
    </div>
  )
}
