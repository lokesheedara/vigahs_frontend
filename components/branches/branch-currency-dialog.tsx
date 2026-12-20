"use client"

import * as React from "react"
import { toast } from "sonner"

import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Select } from "@/components/ui/select"
import { Spinner } from "@/components/ui/spinner"
import { Field } from "@/components/shared/field"
import { useBranch, useSetBranchCurrency } from "@/src/hooks/use-branches"
import { getApiErrorMessage } from "@/src/lib/api/errors"
import { CURRENCY_OPTIONS, type CurrencyCode } from "@/src/lib/currency"

interface BranchCurrencyDialogProps {
  branchId: string
  open: boolean
  onOpenChange: (open: boolean) => void
}

/** Lets a branch admin change the currency their branch's amounts are in. */
export function BranchCurrencyDialog({ branchId, open, onOpenChange }: BranchCurrencyDialogProps) {
  const branch = useBranch(open ? branchId : undefined)
  const setCurrency = useSetBranchCurrency()
  const [currency, setValue] = React.useState<CurrencyCode | null>(null)
  const current = branch.data?.currency
  const chosen = currency ?? current ?? null

  const close = (next: boolean) => {
    if (!next) setValue(null)
    onOpenChange(next)
  }

  const save = async () => {
    if (!chosen || chosen === current) {
      close(false)
      return
    }
    try {
      await setCurrency.mutateAsync({ branchId, currency: chosen })
      toast.success(`Amounts are now shown in ${chosen}`)
      close(false)
    } catch (error) {
      toast.error(getApiErrorMessage(error, "Could not change the currency."))
    }
  }

  return (
    <Dialog open={open} onOpenChange={close}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Branch currency</DialogTitle>
          <DialogDescription>
            {branch.data ? `${branch.data.name} records every amount in this currency.` : "Loading branch…"}
          </DialogDescription>
        </DialogHeader>
        <Field
          label="Currency"
          htmlFor="branch-currency-setting"
          hint="Amounts already recorded keep their numbers; only the currency they are shown in changes."
        >
          <Select
            id="branch-currency-setting"
            items={CURRENCY_OPTIONS}
            value={chosen}
            onValueChange={(value) => setValue(value as CurrencyCode)}
            disabled={!branch.data || setCurrency.isPending}
          />
        </Field>
        <DialogFooter>
          <Button variant="outline" onClick={() => close(false)} disabled={setCurrency.isPending}>
            Cancel
          </Button>
          <Button onClick={save} disabled={!branch.data || setCurrency.isPending}>
            {setCurrency.isPending && <Spinner />}
            Save
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
