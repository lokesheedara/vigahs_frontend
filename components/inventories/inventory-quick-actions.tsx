"use client"

import * as React from "react"
import { CalendarCheck, Minus, Plus } from "lucide-react"
import { toast } from "sonner"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Separator } from "@/components/ui/separator"
import { Spinner } from "@/components/ui/spinner"
import { useUpdateInventoryItem } from "@/src/hooks/use-inventories"
import { getApiErrorMessage } from "@/src/lib/api/errors"
import { formatDate, todayISO } from "@/src/lib/format"
import type { InventoryItem } from "@/src/types/inventory"

interface InventoryQuickActionsProps {
  item: InventoryItem
}

/** Which quick action is in flight, so only that control shows a spinner. */
type PendingAction = "quantity" | "emi" | "inspection"

/**
 * The edits that happen most often in practice — correcting stock on hand,
 * ticking off a paid EMI, and logging an inspection — as one-click PATCHes.
 *
 * Each action sends a single-field body, which is exactly what the API's patch
 * semantics want: every other field is omitted and therefore left untouched.
 */
export function InventoryQuickActions({ item }: InventoryQuickActionsProps) {
  const [inspectionDate, setInspectionDate] = React.useState(todayISO)
  const [pendingAction, setPendingAction] = React.useState<PendingAction | null>(null)

  const update = useUpdateInventoryItem(item.id, {
    onSuccess: () => setPendingAction(null),
    onError: (error) => {
      setPendingAction(null)
      toast.error(getApiErrorMessage(error, "Could not update the item."))
    },
  })

  const isPending = update.isPending
  const { quantity, emis_remaining: emisRemaining } = item
  const unit = item.unit?.trim()

  const adjustQuantity = (delta: number) => {
    const next = quantity + delta
    if (next < 0) return
    setPendingAction("quantity")
    update.mutate(
      { quantity: next },
      {
        onSuccess: (updated) => {
          toast.success(
            updated.quantity === 0
              ? "Marked as out of stock"
              : `${updated.quantity} in stock`,
          )
        },
      },
    )
  }

  const adjustEmis = (delta: number) => {
    if (emisRemaining === null) return
    const next = emisRemaining + delta
    if (next < 0) return
    setPendingAction("emi")
    update.mutate(
      { emis_remaining: next },
      {
        onSuccess: (updated) => {
          toast.success(
            updated.emis_remaining === 0
              ? "All EMIs cleared"
              : `${updated.emis_remaining} EMIs remaining`,
          )
        },
      },
    )
  }

  const logInspection = () => {
    if (!inspectionDate) return
    setPendingAction("inspection")
    update.mutate(
      { last_inspection_date: inspectionDate },
      {
        onSuccess: (updated) => {
          toast.success(`Inspection logged for ${formatDate(updated.last_inspection_date)}`)
        },
      },
    )
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Quick actions</CardTitle>
      </CardHeader>
      <Separator />
      <CardContent className="space-y-5 pt-1">
        <div className="space-y-2">
          <Label htmlFor="inventory-quantity-quick">Quantity in stock</Label>
          <div className="flex items-center gap-3">
            <Button
              variant="outline"
              size="icon-sm"
              aria-label="Remove one from stock"
              title="Remove one from stock"
              disabled={isPending || quantity === 0}
              onClick={() => adjustQuantity(-1)}
            >
              <Minus />
            </Button>
            <span
              id="inventory-quantity-quick"
              className="min-w-10 text-center font-heading text-2xl font-semibold tabular-nums"
              aria-live="polite"
            >
              {pendingAction === "quantity" ? <Spinner /> : quantity}
            </span>
            <Button
              variant="outline"
              size="icon-sm"
              aria-label="Add one to stock"
              title="Add one to stock"
              disabled={isPending}
              onClick={() => adjustQuantity(1)}
            >
              <Plus />
            </Button>
            <span className="text-sm text-muted-foreground">
              {quantity === 0 ? "Out of stock" : (unit ?? "in stock")}
            </span>
          </div>
        </div>

        <div className="space-y-2">
          <Label htmlFor="inventory-emis-quick">EMIs remaining</Label>
          {emisRemaining === null ? (
            <p className="text-sm text-muted-foreground">
              Not tracked for this item — edit it to record an EMI schedule.
            </p>
          ) : (
            <div className="flex items-center gap-3">
              <Button
                variant="outline"
                size="icon-sm"
                aria-label="Record one EMI paid"
                title="Record one EMI paid"
                disabled={isPending || emisRemaining === 0}
                onClick={() => adjustEmis(-1)}
              >
                <Minus />
              </Button>
              <span
                id="inventory-emis-quick"
                className="min-w-10 text-center font-heading text-2xl font-semibold tabular-nums"
                aria-live="polite"
              >
                {pendingAction === "emi" ? <Spinner /> : emisRemaining}
              </span>
              <Button
                variant="outline"
                size="icon-sm"
                aria-label="Add one EMI"
                title="Add one EMI"
                disabled={isPending}
                onClick={() => adjustEmis(1)}
              >
                <Plus />
              </Button>
              <span className="text-sm text-muted-foreground">
                {emisRemaining === 0 ? "Fully paid" : "months left"}
              </span>
            </div>
          )}
        </div>

        <div className="space-y-2">
          <Label htmlFor="inventory-inspection-quick">Log an inspection</Label>
          <div className="flex flex-wrap items-center gap-2">
            <Input
              id="inventory-inspection-quick"
              type="date"
              className="w-40"
              value={inspectionDate}
              disabled={isPending}
              onChange={(event) => setInspectionDate(event.target.value)}
            />
            <Button
              variant="outline"
              disabled={isPending || !inspectionDate}
              onClick={logInspection}
            >
              {pendingAction === "inspection" ? <Spinner /> : <CalendarCheck />}
              Log inspection
            </Button>
          </div>
          <p className="text-xs text-muted-foreground">
            Last logged:{" "}
            {item.last_inspection_date ? formatDate(item.last_inspection_date) : "never"}
          </p>
        </div>
      </CardContent>
    </Card>
  )
}
