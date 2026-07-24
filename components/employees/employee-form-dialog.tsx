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
import { useCreateEmployee } from "@/src/hooks/use-employees"
import { getApiErrorMessage } from "@/src/lib/api/errors"
import type { Branch } from "@/src/types/domain"

const schema = z.object({
  full_name: z.string().trim().min(1, "Full name is required").max(120),
  email: z.string().trim().email("Enter a valid email"),
  branch_id: z.string().min(1, "Select a branch"),
  joining_date: z.string().optional(),
})

type FormValues = z.infer<typeof schema>

interface EmployeeFormDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  /** ROOT_ADMIN: branches to choose from. */
  branches?: Branch[]
  /** ADMIN: their fixed branch id — hides the branch selector. */
  lockedBranchId?: string
}

export function EmployeeFormDialog({
  open,
  onOpenChange,
  branches,
  lockedBranchId,
}: EmployeeFormDialogProps) {
  const createEmployee = useCreateEmployee()
  const showBranchSelect = !lockedBranchId

  const {
    register,
    handleSubmit,
    reset,
    control,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { full_name: "", email: "", branch_id: lockedBranchId ?? "", joining_date: "" },
  })

  React.useEffect(() => {
    if (open) {
      reset({ full_name: "", email: "", branch_id: lockedBranchId ?? "", joining_date: "" })
    }
  }, [open, lockedBranchId, reset])

  const branchOptions = React.useMemo(
    () => (branches ?? []).filter((b) => b.is_active).map((b) => ({ label: b.name, value: b.id })),
    [branches],
  )

  const onSubmit = handleSubmit(async (values) => {
    try {
      await createEmployee.mutateAsync({
        full_name: values.full_name,
        email: values.email,
        branch_id: values.branch_id,
        joining_date: values.joining_date ? values.joining_date : null,
      })
      toast.success("Employee added")
      onOpenChange(false)
    } catch (error) {
      toast.error(getApiErrorMessage(error))
    }
  })

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Add employee</DialogTitle>
          <DialogDescription>
            Register a new employee. Leave allocations start from your organization&apos;s defaults.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={onSubmit} className="space-y-4" noValidate>
          <Field label="Full name" htmlFor="emp-name" error={errors.full_name?.message} required>
            <Input
              id="emp-name"
              placeholder="e.g. John Tan"
              disabled={createEmployee.isPending}
              aria-invalid={Boolean(errors.full_name)}
              {...register("full_name")}
            />
          </Field>

          <Field label="Email" htmlFor="emp-email" error={errors.email?.message} required>
            <Input
              id="emp-email"
              type="email"
              placeholder="employee@company.com"
              disabled={createEmployee.isPending}
              aria-invalid={Boolean(errors.email)}
              {...register("email")}
            />
          </Field>

          {showBranchSelect && (
            <Field label="Branch" htmlFor="emp-branch" error={errors.branch_id?.message} required>
              <Controller
                control={control}
                name="branch_id"
                render={({ field }) => (
                  <Select
                    id="emp-branch"
                    items={branchOptions}
                    value={field.value || null}
                    onValueChange={field.onChange}
                    placeholder={branchOptions.length ? "Select a branch" : "No active branches"}
                    disabled={createEmployee.isPending || branchOptions.length === 0}
                    aria-invalid={Boolean(errors.branch_id)}
                  />
                )}
              />
            </Field>
          )}

          <Field
            label="Joining date"
            htmlFor="emp-joining"
            error={errors.joining_date?.message}
            hint="Optional — defaults to today if left blank."
          >
            <Input
              id="emp-joining"
              type="date"
              disabled={createEmployee.isPending}
              {...register("joining_date")}
            />
          </Field>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={createEmployee.isPending}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={
                createEmployee.isPending || (showBranchSelect && branchOptions.length === 0)
              }
            >
              {createEmployee.isPending && <Spinner />}
              Add employee
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
