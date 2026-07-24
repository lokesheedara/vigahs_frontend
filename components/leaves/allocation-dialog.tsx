"use client"

import * as React from "react"
import { useForm } from "react-hook-form"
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
import { Field } from "@/components/shared/field"
import { useUpdateLeaveAllocation } from "@/src/hooks/use-leaves"
import { getApiErrorMessage } from "@/src/lib/api/errors"

const schema = z.object({
  total_days: z.coerce
    .number({ message: "Enter a number" })
    .int("Must be a whole number")
    .min(0, "Cannot be negative")
    .max(365, "That seems too high"),
})

type FormInput = z.input<typeof schema>
type FormValues = z.output<typeof schema>

interface AllocationDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  employeeId: string
  year: number
  currentAllocation?: number
}

export function AllocationDialog({
  open,
  onOpenChange,
  employeeId,
  year,
  currentAllocation,
}: AllocationDialogProps) {
  const updateAllocation = useUpdateLeaveAllocation(employeeId)

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<FormInput, unknown, FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { total_days: currentAllocation ?? 0 },
  })

  React.useEffect(() => {
    if (open) reset({ total_days: currentAllocation ?? 0 })
  }, [open, currentAllocation, reset])

  const onSubmit = handleSubmit(async (values) => {
    try {
      await updateAllocation.mutateAsync({ year, data: { total_days: values.total_days } })
      toast.success(`Allocation updated for ${year}`)
      onOpenChange(false)
    } catch (error) {
      toast.error(getApiErrorMessage(error))
    }
  })

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Leave allocation — {year}</DialogTitle>
          <DialogDescription>
            Set the total number of annual leave days allocated for this year.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={onSubmit} className="space-y-4" noValidate>
          <Field
            label="Total days"
            htmlFor="allocation-days"
            error={errors.total_days?.message}
            required
          >
            <Input
              id="allocation-days"
              type="number"
              min={0}
              max={365}
              disabled={updateAllocation.isPending}
              aria-invalid={Boolean(errors.total_days)}
              {...register("total_days")}
            />
          </Field>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={updateAllocation.isPending}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={updateAllocation.isPending}>
              {updateAllocation.isPending && <Spinner />}
              Save allocation
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
