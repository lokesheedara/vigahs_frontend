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
import { formatDate } from "@/src/lib/format"
import { formatSignedAmount } from "@/src/lib/petty-cash/format"
import type { PettyCashEntry } from "@/src/types/petty-cash"

interface DeletePettyCashDialogProps {
  /** The entry pending deletion, or null when the dialog is closed. */
  entry: PettyCashEntry | null
  onOpenChange: (open: boolean) => void
  onConfirm: () => void
  isDeleting: boolean
}

/**
 * Confirmation dialog for deleting a petty cash entry.
 *
 * Deleting removes the movement from the ledger, so the branch balance shifts by
 * this amount — the copy says so, because the usual fix for a wrong figure is to
 * correct the entry rather than to delete it.
 */
export function DeletePettyCashDialog({
  entry,
  onOpenChange,
  onConfirm,
  isDeleting,
}: DeletePettyCashDialogProps) {
  return (
    <Dialog
      open={entry !== null}
      onOpenChange={(open) => {
        // Don't allow closing mid-request.
        if (isDeleting) return
        onOpenChange(open)
      }}
    >
      <DialogContent showClose={!isDeleting} className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Delete petty cash entry</DialogTitle>
          <DialogDescription>
            This permanently deletes the{" "}
            <span className="font-medium text-foreground">
              {entry ? formatSignedAmount(entry.entry_type, entry.amount) : ""}
            </span>{" "}
            entry dated{" "}
            <span className="font-medium text-foreground">
              {entry ? formatDate(entry.entry_date) : ""}
            </span>
            , and the branch balance moves by that amount. It cannot be undone — if
            the figure or the date is simply wrong, correct the entry instead.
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
            {isDeleting ? "Deleting…" : "Delete entry"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
