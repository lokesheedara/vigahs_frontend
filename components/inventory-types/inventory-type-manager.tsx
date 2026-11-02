"use client"

import * as React from "react"
import { Boxes } from "lucide-react"

import { TypeCatalogue } from "@/components/module-kit/type-catalogue"
import { InventoryTypeFormDialog } from "@/components/inventory-types/inventory-type-form-dialog"
import { useCurrentUser } from "@/src/hooks/use-current-user"
import { useInventoryTypes } from "@/src/hooks/use-inventory-types"
import { isRootAdmin } from "@/src/lib/auth/roles"

/** The org-wide inventory type catalogue; only ROOT_ADMIN can add to it. */
export function InventoryTypeManager() {
  const { data: user } = useCurrentUser()
  const isRoot = isRootAdmin(user)

  // `false` — show inactive types too, so the list matches what the API stores.
  const typesQuery = useInventoryTypes(false)
  const [createOpen, setCreateOpen] = React.useState(false)

  return (
    <>
      <TypeCatalogue
        title="Inventory types"
        icon={Boxes}
        emptyTitle="No inventory types yet"
        emptyHintRoot="Create a type such as “tools” or “uniforms” before registering items."
        emptyHint="A root administrator needs to create a type before items can be registered."
        types={typesQuery.data}
        isLoading={typesQuery.isLoading}
        error={typesQuery.isError ? typesQuery.error : null}
        onRetry={() => typesQuery.refetch()}
        isRoot={isRoot}
        onCreate={() => setCreateOpen(true)}
      />
      {isRoot && <InventoryTypeFormDialog open={createOpen} onOpenChange={setCreateOpen} />}
    </>
  )
}
