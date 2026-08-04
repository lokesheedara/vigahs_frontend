"use client"

import * as React from "react"
import { PlusIcon, Tags } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { EmptyState, ErrorState, TableSkeleton } from "@/components/shared/data-states"
import { ActiveBadge } from "@/components/shared/status-badge"
import { PageHeader } from "@/components/shared/page-header"
import { VehicleTypeFormDialog } from "@/components/vehicle-types/vehicle-type-form-dialog"
import { useCurrentUser } from "@/src/hooks/use-current-user"
import { useVehicleTypes } from "@/src/hooks/use-vehicle-types"
import { isRootAdmin } from "@/src/lib/auth/roles"
import { formatDate } from "@/src/lib/format"

/**
 * Vehicle types are org-wide: everyone can see the list, only ROOT_ADMIN can add
 * to it. The API has no update or delete endpoint for types, so there are no row
 * actions here by design.
 */
export function VehicleTypeManager() {
  const { data: user } = useCurrentUser()
  const isRoot = isRootAdmin(user)

  // `false` — show inactive types too, so the list matches what the API stores.
  const typesQuery = useVehicleTypes(false)
  const types = typesQuery.data ?? []

  const [createOpen, setCreateOpen] = React.useState(false)

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Vehicle types"
        description={
          isRoot
            ? "Shared across every branch. Types can be created but not edited or deleted."
            : "Shared across every branch. Only a root administrator can add new types."
        }
        actions={
          isRoot ? (
            <Button onClick={() => setCreateOpen(true)}>
              <PlusIcon />
              New type
            </Button>
          ) : undefined
        }
      />

      <Card>
        <CardContent className="px-0">
          {typesQuery.isLoading ? (
            <TableSkeleton headers={["Name", "Description", "Status", "Created"]} />
          ) : typesQuery.isError ? (
            <ErrorState error={typesQuery.error} onRetry={() => typesQuery.refetch()} />
          ) : types.length === 0 ? (
            <EmptyState
              icon={Tags}
              title="No vehicle types yet"
              description={
                isRoot
                  ? "Create a type such as “bike” or “van” before registering vehicles."
                  : "A root administrator needs to create a type before vehicles can be registered."
              }
              action={
                isRoot ? (
                  <Button size="sm" onClick={() => setCreateOpen(true)}>
                    <PlusIcon />
                    New type
                  </Button>
                ) : undefined
              }
            />
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead>Description</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Created</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {types.map((type) => (
                  <TableRow key={type.id}>
                    <TableCell className="font-medium">{type.name}</TableCell>
                    <TableCell className="max-w-sm truncate text-muted-foreground">
                      {type.description || "—"}
                    </TableCell>
                    <TableCell>
                      <ActiveBadge active={type.is_active} />
                    </TableCell>
                    <TableCell className="text-muted-foreground">
                      {formatDate(type.created_at)}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      {isRoot && (
        <VehicleTypeFormDialog open={createOpen} onOpenChange={setCreateOpen} />
      )}
    </div>
  )
}
