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
  PaySection,
  PersonalSection,
  TrainingSection,
} from "@/components/employees/employee-form-sections"
import { courseLabel } from "@/components/employees/crew-columns"
import {
  AttachmentsEditor,
  useUploadPendingAttachments,
  type PendingAttachment,
} from "@/components/shared/attachments-editor"
import { useCurrency } from "@/src/hooks/use-currency"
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
  }
}

function updateBody(values: EmployeeFormValues) {
  return {
    ...toProfilePayload(values),
    full_name: values.full_name,
    is_active: values.is_active,
  }
}

/**
 * Add an employee, or edit an existing one, with the whole crew-register record:
 * personal details, work pass, passport, safety cards, pay, training and
 * documents (passport copy, work permit, contract, salary vouchers, photo...).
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
  const [pending, setPending] = React.useState<PendingAttachment[]>([])
  const [uploading, setUploading] = React.useState(false)
  const uploadPending = useUploadPendingAttachments("employees")
  const isPending = createEmployee.isPending || updateEmployee.isPending || uploading
  const showBranchSelect = !isEdit && !lockedBranchId

  const {
    register,
    handleSubmit,
    reset,
    control,
    setError,
    watch,
    formState: { errors },
  } = useForm<EmployeeFormValues>({
    resolver: zodResolver(employeeFormSchema),
    defaultValues: emptyEmployeeFormValues(lockedBranchId),
  })

  React.useEffect(() => {
    if (!open) return
    reset(employee ? employeeToFormValues(employee) : emptyEmployeeFormValues(lockedBranchId))
    setPending([])
  }, [open, employee, lockedBranchId, reset])

  const { currencyOf } = useCurrency()
  const currency = currencyOf(watch("branch_id") || employee?.branch_id)
  const trainings = watch("trainings")
  const courseOptions = React.useMemo(
    () =>
      trainings
        .filter((training) => training.course.trim())
        .map((training) => {
          const label = courseLabel(training.course.trim())
          return { value: label, label }
        }),
    [trainings],
  )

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
        const created = await createEmployee.mutateAsync(createBody(values))
        if (pending.length) {
          setUploading(true)
          const failed = await uploadPending(created.id, pending).finally(() => setUploading(false))
          if (failed.length) {
            toast.error(
              `${created.full_name} was added, but ${failed.join(", ")} could not be attached. Attach ${failed.length === 1 ? "it" : "them"} again from the employee's page.`,
            )
            onOpenChange(false)
            return
          }
        }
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
          <PaySection {...shared} currency={currency} />
          <TrainingSection control={control} errors={errors} disabled={isPending} />
          <fieldset className="space-y-3">
            <legend className="mb-1 text-xs font-semibold tracking-wide text-sea uppercase">
              Documents
            </legend>
            <AttachmentsEditor
              owner="employees"
              ownerId={employee?.id}
              pending={pending}
              onPendingChange={setPending}
              courseOptions={courseOptions}
              disabled={isPending}
              idPrefix="emp-docs"
            />
          </fieldset>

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
