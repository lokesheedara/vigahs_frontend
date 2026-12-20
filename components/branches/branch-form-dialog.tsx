"use client"

import * as React from "react"
import { Controller, useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"
import { toast } from "sonner"

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Spinner } from "@/components/ui/spinner"
import { Checkbox } from "@/components/ui/checkbox"
import { Label } from "@/components/ui/label"
import { Select } from "@/components/ui/select"
import { Field } from "@/components/shared/field"
import { useCreateBranch, useUpdateBranch } from "@/src/hooks/use-branches"
import { getApiErrorMessage } from "@/src/lib/api/errors"
import {
  CURRENCIES,
  CURRENCY_OPTIONS,
  DEFAULT_CURRENCY,
  type CurrencyCode,
} from "@/src/lib/currency"
import type { Branch } from "@/src/types/domain"

const schema = z.object({
  name: z.string().trim().min(1, "Branch name is required").max(120),
  address: z.string().trim().min(1, "Address is required").max(500),
  currency: z.enum(CURRENCIES.map((c) => c.code) as [CurrencyCode, ...CurrencyCode[]]),
  is_active: z.boolean(),
})

type FormValues = z.infer<typeof schema>

interface BranchFormDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  /** Provide a branch to edit; omit to create. */
  branch?: Branch
}

export function BranchFormDialog({ open, onOpenChange, branch }: BranchFormDialogProps) {
  const isEdit = Boolean(branch)
  const createBranch = useCreateBranch()
  const updateBranch = useUpdateBranch(branch?.id ?? "")

  const {
    register,
    control,
    handleSubmit,
    reset,
    setValue,
    watch,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { name: "", address: "", currency: DEFAULT_CURRENCY, is_active: true },
  })

  // Sync form values whenever the dialog opens (create vs edit).
  React.useEffect(() => {
    if (open) {
      reset({
        name: branch?.name ?? "",
        address: branch?.address ?? "",
        currency: branch?.currency ?? DEFAULT_CURRENCY,
        is_active: branch?.is_active ?? true,
      })
    }
  }, [open, branch, reset])

  const isActive = watch("is_active")
  const isPending = createBranch.isPending || updateBranch.isPending

  const onSubmit = handleSubmit(async (values) => {
    try {
      if (isEdit) {
        await updateBranch.mutateAsync({
          name: values.name,
          address: values.address,
          currency: values.currency,
          is_active: values.is_active,
        })
        toast.success("Branch updated")
      } else {
        await createBranch.mutateAsync({
          name: values.name,
          address: values.address,
          currency: values.currency,
        })
        toast.success("Branch created")
      }
      onOpenChange(false)
    } catch (error) {
      toast.error(getApiErrorMessage(error))
    }
  })

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{isEdit ? "Edit branch" : "New branch"}</DialogTitle>
          <DialogDescription>
            {isEdit
              ? "Update this branch's details."
              : "Create a new branch (company location) in your organization."}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={onSubmit} className="space-y-4" noValidate>
          <Field label="Branch name" htmlFor="branch-name" error={errors.name?.message} required>
            <Input
              id="branch-name"
              placeholder="e.g. Singapore HQ"
              disabled={isPending}
              aria-invalid={Boolean(errors.name)}
              {...register("name")}
            />
          </Field>

          <Field label="Address" htmlFor="branch-address" error={errors.address?.message} required>
            <Input
              id="branch-address"
              placeholder="e.g. 1 Marina Blvd, Singapore"
              disabled={isPending}
              aria-invalid={Boolean(errors.address)}
              {...register("address")}
            />
          </Field>

          <Field
            label="Currency"
            htmlFor="branch-currency"
            hint={
              isEdit
                ? "Changing it relabels existing amounts; they are not converted."
                : "Every amount this branch records is in this currency."
            }
            required
          >
            <Controller
              control={control}
              name="currency"
              render={({ field }) => (
                <Select
                  id="branch-currency"
                  items={CURRENCY_OPTIONS}
                  value={field.value}
                  onValueChange={field.onChange}
                  disabled={isPending}
                />
              )}
            />
          </Field>

          {isEdit && (
            <div className="flex items-center gap-2">
              <Checkbox
                id="branch-active"
                checked={isActive}
                onCheckedChange={(checked) => setValue("is_active", checked === true)}
                disabled={isPending}
              />
              <Label htmlFor="branch-active" className="font-normal">
                Branch is active
              </Label>
            </div>
          )}

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={isPending}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={isPending}>
              {isPending && <Spinner />}
              {isEdit ? "Save changes" : "Create branch"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
