"use client"

import * as React from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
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
import { Spinner } from "@/components/ui/spinner"
import {
  PassSections,
  PersonalSection,
  TrainingSection,
} from "@/components/employees/employee-form-sections"
import {
  emptyEmployeeFormValues,
  employeeFormSchema,
  employeeToFormValues,
  toProfilePayload,
  type EmployeeFormValues,
} from "@/components/employees/employee-form-schema"
import { useCreateEmployee, useUpdateEmployee } from "@/src/hooks/use-employees"
import { getApiErrorMessage, isConflictError } from "@/src/lib/api/errors"
import type { Branch, Employee } from "@/src/types/domain"

/** Seed suggestions for the nationality field, merged with those already on the register. */
const COMMON_NATIONALITIES = ["MALAYSIAN", "BANGLADESHI", "INDIAN", "CHINESE", "MYANMAR", "THAI"]

interface EmployeeFormDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  /** Provide an employee to edit (PATCH); omit to add one (POST). */
  employee?: Employee
  /** ROOT_ADMIN on the company view: branches to choose from. */
  branches?: Branch[]
  /** A fixed branch (branch ADMIN, or root viewing as a branch) — hides the selector. */
  lockedBranchId?: string
  /** Nationalities already on the register, offered as suggestions. */
  nationalities?: readonly string[]
}

function createBody(values: EmployeeFormValues) {
  return {
    ...toProfilePayload(values),
    full_name: values.full_name,
    branch_id: values.branch_id,
    joining_date: values.joining_date || null,
  }
}

function updateBody(values: EmployeeFormValues) {
  return {
    ...toProfilePayload(values),
    full_name: values.full_name,
    is_active: values.is_active,
    // The backend does not accept clearing the joining date.
    ...(values.joining_date ? { joining_date: values.joining_date } : {}),
  }
}

/**
 * Add an employee, or edit an existing one, with the whole crew-register record
 * in four sections: Personal, Work pass & ID, Safety cards and Training.
 * The branch is fixed once an employee exists, so it is only offered when adding.
 */
export function EmployeeFormDialog({
  open,
  onOpenChange,
  employee,
  branches,
  lockedBranchId,
  nationalities = [],
}: EmployeeFormDialogProps) {
  const isEdit = Boolean(employee)
  const createEmployee = useCreateEmployee()
  const updateEmployee = useUpdateEmployee(employee?.id ?? "")
  const isPending = createEmployee.isPending || updateEmployee.isPending
  const showBranchSelect = !isEdit && !lockedBranchId

  const {
    register,
    handleSubmit,
    reset,
    control,
    setError,
    formState: { errors },
  } = useForm<EmployeeFormValues>({
    resolver: zodResolver(employeeFormSchema),
    defaultValues: emptyEmployeeFormValues(lockedBranchId),
  })

  React.useEffect(() => {
    if (!open) return
    reset(employee ? employeeToFormValues(employee) : emptyEmployeeFormValues(lockedBranchId))
  }, [open, employee, lockedBranchId, reset])

  const branchOptions = React.useMemo(
    () => (branches ?? []).filter((b) => b.is_active).map((b) => ({ label: b.name, value: b.id })),
    [branches],
  )

  const suggestions = React.useMemo(
    () => [...new Set([...COMMON_NATIONALITIES, ...nationalities])].sort(),
    [nationalities],
  )

  const onSubmit = handleSubmit(async (values) => {
    try {
      if (employee) {
        await updateEmployee.mutateAsync(updateBody(values))
      } else {
        await createEmployee.mutateAsync(createBody(values))
      }
      toast.success(isEdit ? "Employee updated" : "Employee added")
      onOpenChange(false)
    } catch (error) {
      const message = getApiErrorMessage(error, "Could not save the employee.")
      if (isConflictError(error)) setError("email", { type: "server", message })
      else toast.error(message)
    }
  })

  const shared = { register, errors, disabled: isPending }

  return (
    <Dialog open={open} onOpenChange={(next) => !isPending && onOpenChange(next)}>
      <DialogContent showClose={!isPending} className="sm:max-w-3xl">
        <DialogHeader>
          <DialogTitle>{isEdit ? "Edit employee" : "Add employee"}</DialogTitle>
          <DialogDescription>
            {isEdit
              ? "Update this worker's details, passes and training."
              : "Register a new worker. Only the name is required; fill in the rest as you have it."}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={onSubmit} className="space-y-6" noValidate>
          <PersonalSection
            {...shared}
            control={control}
            branchOptions={showBranchSelect ? branchOptions : undefined}
            showActive={isEdit}
            nationalitySuggestions={suggestions}
          />
          <PassSections {...shared} />
          <TrainingSection control={control} disabled={isPending} />

          <DialogFooter className="sticky bottom-0 -mx-6 -mb-6 border-t border-border bg-popover px-6 py-4">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={isPending}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={isPending || (showBranchSelect && branchOptions.length === 0)}>
              {isPending && <Spinner />}
              {isEdit ? "Save changes" : "Add employee"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
