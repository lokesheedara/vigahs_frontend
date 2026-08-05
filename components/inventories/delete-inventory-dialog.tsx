"use client"

import { Loader2 } from "lucide-react"

import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import type { InventoryItem } from "@/src/types/inventory"

interface DeleteInventoryDialogProps {
  /** The item pending deletion, or null when the dialog is closed. */
  item: InventoryItem | null
  onOpenChange: (open: boolean) => void
  onConfirm: () => void
  isDeleting: boolean
}

/**
 * Confirmation dialog for deleting an inventory item. This is a hard delete — the
 * record is removed outright rather than deactivated — so the copy says so and
 * the user must confirm explicitly.
 */
export function DeleteInventoryDialog({
  item,
  onOpenChange,
  onConfirm,
  isDeleting,
}: DeleteInventoryDialogProps) {
  return (
    <Dialog
      open={item !== null}
      onOpenChange={(open) => {
        // Don't allow closing mid-request.
        if (isDeleting) return
        onOpenChange(open)
      }}
    >
      <DialogContent showClose={!isDeleting} className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Delete inventory item</DialogTitle>
          <DialogDescription>
            This permanently deletes{" "}
            <span className="font-medium text-foreground">{item?.item_code}</span>{" "}
            and its quantity, EMI and inspection details. This is a hard delete, not
            a deactivation, and it cannot be undone — to keep the record but take
            the item out of service, edit it and clear{" "}
            <span className="font-medium text-foreground">Item is active</span>{" "}
            instead.
          </DialogDescription>
        </DialogHeader>

        <DialogFooter>
          <DialogClose
            render={
              <Button variant="outline" disabled={isDeleting}>
                Cancel
              </Button>
            }
          />
          <Button variant="destructive" onClick={onConfirm} disabled={isDeleting}>
            {isDeleting && <Loader2 className="animate-spin" />}
            {isDeleting ? "Deleting…" : "Delete item"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
