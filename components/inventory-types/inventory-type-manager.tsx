"use client"

import * as React from "react"
import { Boxes } from "lucide-react"

import { TypeCatalogue } from "@/components/module-kit/type-catalogue"
import { InventoryTypeFormDialog } from "@/components/inventory-types/inventory-type-form-dialog"
import { useCurrentUser } from "@/src/hooks/use-current-user"
import { useInventoryTypes } from "@/src/hooks/use-inventory-types"
import { isBranchAdmin, isRootAdmin } from "@/src/lib/auth/roles"

/** The org-wide inventory type catalogue; root and branch admins can add to it. */
export function InventoryTypeManager() {
  const { data: user } = useCurrentUser()
  const canCreate = isRootAdmin(user) || isBranchAdmin(user)

  // `false` — show inactive types too, so the list matches what the API stores.
  const typesQuery = useInventoryTypes(false)
  const [createOpen, setCreateOpen] = React.useState(false)

  return (
    <>
      <TypeCatalogue
        title="Inventory types"
        icon={Boxes}
        emptyTitle="No inventory types yet"
        emptyHintCreate="Create a type such as “tools” or “uniforms” before registering items."
        emptyHint="An administrator needs to create a type before items can be registered."
        types={typesQuery.data}
        isLoading={typesQuery.isLoading}
        error={typesQuery.isError ? typesQuery.error : null}
        onRetry={() => typesQuery.refetch()}
        canCreate={canCreate}
        onCreate={() => setCreateOpen(true)}
      />
      {canCreate && <InventoryTypeFormDialog open={createOpen} onOpenChange={setCreateOpen} />}
    </>
  )
}
