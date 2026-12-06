"use client"

import * as React from "react"
import { Truck } from "lucide-react"

import { TypeCatalogue } from "@/components/module-kit/type-catalogue"
import { VehicleTypeFormDialog } from "@/components/vehicle-types/vehicle-type-form-dialog"
import { useCurrentUser } from "@/src/hooks/use-current-user"
import { useVehicleTypes } from "@/src/hooks/use-vehicle-types"
import { isBranchAdmin, isRootAdmin } from "@/src/lib/auth/roles"

/** The org-wide vehicle type catalogue; root and branch admins can add to it. */
export function VehicleTypeManager() {
  const { data: user } = useCurrentUser()
  const canCreate = isRootAdmin(user) || isBranchAdmin(user)

  // `false` — show inactive types too, so the list matches what the API stores.
  const typesQuery = useVehicleTypes(false)
  const [createOpen, setCreateOpen] = React.useState(false)

  return (
    <>
      <TypeCatalogue
        title="Vehicle types"
        icon={Truck}
        emptyTitle="No vehicle types yet"
        emptyHintCreate="Create a type such as “bike” or “van” before registering vehicles."
        emptyHint="An administrator needs to create a type before vehicles can be registered."
        types={typesQuery.data}
        isLoading={typesQuery.isLoading}
        error={typesQuery.isError ? typesQuery.error : null}
        onRetry={() => typesQuery.refetch()}
        canCreate={canCreate}
        onCreate={() => setCreateOpen(true)}
      />
      {canCreate && <VehicleTypeFormDialog open={createOpen} onOpenChange={setCreateOpen} />}
    </>
  )
}
