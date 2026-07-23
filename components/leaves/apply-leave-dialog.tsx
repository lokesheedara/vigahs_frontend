"use client"

import * as React from "react"
import { useForm, Controller } from "react-hook-form"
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
import { Select } from "@/components/ui/select"
import { Spinner } from "@/components/ui/spinner"
import { Field } from "@/components/shared/field"
import { useApplyLeave } from "@/src/hooks/use-leaves"
import { getApiErrorMessage } from "@/src/lib/api/errors"
import { dayCount } from "@/src/lib/format"
import { LEAVE_TYPE_LABELS, LeaveType } from "@/src/types/domain"

const schema = z
  .object({
    leave_type: z.enum(["ANNUAL", "MC"]),
    start_date: z.string().min(1, "Start date is required"),
    end_date: z.string().min(1, "End date is required"),
  })
  .refine((v) => new Date(v.end_date) >= new Date(v.start_date), {
    message: "End date cannot be before the start date",
    path: ["end_date"],
  })

type FormValues = z.infer<typeof schema>

const LEAVE_TYPE_OPTIONS = Object.values(LeaveType).map((value) => ({
  value,
  label: LEAVE_TYPE_LABELS[value],
}))

interface ApplyLeaveDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  employeeId: string
  employeeName?: string
}

export function ApplyLeaveDialog({
  open,
  onOpenChange,
  employeeId,
  employeeName,
}: ApplyLeaveDialogProps) {
  const applyLeave = useApplyLeave(employeeId)

  const {
    register,
    handleSubmit,
    reset,
    control,
    watch,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { leave_type: "ANNUAL", start_date: "", end_date: "" },
  })

  React.useEffect(() => {
    if (open) reset({ leave_type: "ANNUAL", start_date: "", end_date: "" })
  }, [open, reset])

  const start = watch("start_date")
  const end = watch("end_date")
  const days = start && end ? dayCount(start, end) : 0

  const onSubmit = handleSubmit(async (values) => {
    try {
      await applyLeave.mutateAsync(values)
      toast.success("Leave application recorded")
      onOpenChange(false)
    } catch (error) {
      toast.error(getApiErrorMessage(error))
    }
  })

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Apply for leave</DialogTitle>
          <DialogDescription>
            Record a leave application{employeeName ? ` for ${employeeName}` : ""}.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={onSubmit} className="space-y-4" noValidate>
          <Field label="Leave type" htmlFor="leave-type" error={errors.leave_type?.message} required>
            <Controller
              control={control}
              name="leave_type"
              render={({ field }) => (
                <Select
                  id="leave-type"
                  items={LEAVE_TYPE_OPTIONS}
                  value={field.value}
                  onValueChange={field.onChange}
                  disabled={applyLeave.isPending}
                />
              )}
            />
          </Field>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Field label="Start date" htmlFor="leave-start" error={errors.start_date?.message} required>
              <Input
                id="leave-start"
                type="date"
                disabled={applyLeave.isPending}
                aria-invalid={Boolean(errors.start_date)}
                {...register("start_date")}
              />
            </Field>
            <Field label="End date" htmlFor="leave-end" error={errors.end_date?.message} required>
              <Input
                id="leave-end"
                type="date"
                disabled={applyLeave.isPending}
                aria-invalid={Boolean(errors.end_date)}
                {...register("end_date")}
              />
            </Field>
          </div>

          {days > 0 && (
            <p className="rounded-lg bg-muted/60 px-3 py-2 text-sm text-muted-foreground">
              Duration: <span className="font-medium text-foreground">{days}</span>{" "}
              {days === 1 ? "day" : "days"}
            </p>
          )}

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={applyLeave.isPending}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={applyLeave.isPending}>
              {applyLeave.isPending && <Spinner />}
              Submit leave
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
