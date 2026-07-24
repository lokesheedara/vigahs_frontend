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
import { useRecordAttendance } from "@/src/hooks/use-attendance"
import { getApiErrorMessage } from "@/src/lib/api/errors"
import { todayISO } from "@/src/lib/format"
import { ATTENDANCE_STATUS_LABELS, AttendanceStatus } from "@/src/types/domain"

const schema = z.object({
  date: z.string().min(1, "Date is required"),
  status: z.enum(["PRESENT", "ABSENT", "ON_LEAVE"]),
})

type FormValues = z.infer<typeof schema>

const STATUS_OPTIONS = Object.values(AttendanceStatus).map((value) => ({
  value,
  label: ATTENDANCE_STATUS_LABELS[value],
}))

interface RecordAttendanceDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  employeeId: string
  employeeName?: string
}

export function RecordAttendanceDialog({
  open,
  onOpenChange,
  employeeId,
  employeeName,
}: RecordAttendanceDialogProps) {
  const recordAttendance = useRecordAttendance(employeeId)

  const {
    register,
    handleSubmit,
    reset,
    control,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { date: todayISO(), status: "PRESENT" },
  })

  React.useEffect(() => {
    if (open) reset({ date: todayISO(), status: "PRESENT" })
  }, [open, reset])

  const onSubmit = handleSubmit(async (values) => {
    try {
      await recordAttendance.mutateAsync(values)
      toast.success("Attendance recorded")
      onOpenChange(false)
    } catch (error) {
      toast.error(getApiErrorMessage(error))
    }
  })

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Record attendance</DialogTitle>
          <DialogDescription>
            Log an attendance entry{employeeName ? ` for ${employeeName}` : ""}.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={onSubmit} className="space-y-4" noValidate>
          <Field label="Date" htmlFor="att-date" error={errors.date?.message} required>
            <Input
              id="att-date"
              type="date"
              max={todayISO()}
              disabled={recordAttendance.isPending}
              aria-invalid={Boolean(errors.date)}
              {...register("date")}
            />
          </Field>

          <Field label="Status" htmlFor="att-status" error={errors.status?.message} required>
            <Controller
              control={control}
              name="status"
              render={({ field }) => (
                <Select
                  id="att-status"
                  items={STATUS_OPTIONS}
                  value={field.value}
                  onValueChange={field.onChange}
                  disabled={recordAttendance.isPending}
                />
              )}
            />
          </Field>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={recordAttendance.isPending}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={recordAttendance.isPending}>
              {recordAttendance.isPending && <Spinner />}
              Save
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
