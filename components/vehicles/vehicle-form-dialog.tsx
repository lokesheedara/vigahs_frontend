"use client"

import * as React from "react"
import { Controller, useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"
import { AlertCircle } from "lucide-react"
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
import { Checkbox } from "@/components/ui/checkbox"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select } from "@/components/ui/select"
import { Spinner } from "@/components/ui/spinner"
import { Textarea } from "@/components/ui/textarea"
import { typeSelectPlaceholder } from "@/components/module-kit/asset-filters"
import { Field } from "@/components/shared/field"
import { useCreateVehicle, useUpdateVehicle } from "@/src/hooks/use-vehicles"
import {
  getApiErrorMessage,
  getApiErrorStatus,
  isConflictError,
} from "@/src/lib/api/errors"
import {
  MAX_NOTES_LENGTH,
  MAX_REGISTRATION_LENGTH,
} from "@/src/lib/vehicles/format"
import {
  buildVehicleCreate,
  buildVehiclePatch,
  emptyVehicleFormValues,
  isEmptyPatch,
  vehicleToFormValues,
  type VehicleFormValues,
} from "@/src/lib/vehicles/patch"
import type { Branch } from "@/src/types/domain"
import type { Vehicle, VehicleType } from "@/src/types/vehicle"

/** Optional `YYYY-MM-DD`. */
const dateString = z
  .string()
  .trim()
  .refine((value) => value === "" || /^\d{4}-\d{2}-\d{2}$/.test(value), "Use YYYY-MM-DD")

/**
 * Optional decimal amount, `>= 0` with at most 2 decimal places. Kept as a
 * string: `emi_per_month` is a Decimal on the server and travels as a string, so
 * parsing it to a float here would risk sending back a different value.
 */
const emiString = z
  .string()
  .trim()
  .refine(
    (value) => value === "" || /^\d+(\.\d{1,2})?$/.test(value),
    "Enter 0 or more, with up to 2 decimal places",
  )

/** Optional integer `>= 0`. */
const countString = z
  .string()
  .trim()
  .refine((value) => value === "" || /^\d+$/.test(value), "Enter a whole number, 0 or more")

/**
 * The branch field is required for a ROOT_ADMIN and must not exist at all for a
 * branch ADMIN, so the schema is built per role.
 */
function buildSchema(requireBranch: boolean) {
  return z
    .object({
      vehicle_type_id: z.string().min(1, "Select a vehicle type"),
      registration_number: z
        .string()
        .trim()
        .min(1, "Registration number is required")
        .max(MAX_REGISTRATION_LENGTH, `Use at most ${MAX_REGISTRATION_LENGTH} characters`),
      branch_id: z.string().optional(),
      make: z.string().trim().max(120, "Use at most 120 characters"),
      model: z.string().trim().max(120, "Use at most 120 characters"),
      purchase_date: dateString,
      emi_per_month: emiString,
      emis_remaining: countString,
      last_inspection_date: dateString,
      notes: z.string().trim().max(MAX_NOTES_LENGTH, `Use at most ${MAX_NOTES_LENGTH} characters`),
      is_active: z.boolean(),
    })
    .superRefine((values, ctx) => {
      if (requireBranch && !values.branch_id) {
        ctx.addIssue({
          code: "custom",
          path: ["branch_id"],
          message: "Select a branch — it is required when registering as root admin",
        })
      }
    })
}

interface VehicleFormDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  /** Provide a vehicle to edit (PATCH); omit to register a new one (POST). */
  vehicle?: Vehicle
  /** Active types only — a vehicle cannot be registered against an inactive type. */
  vehicleTypes: VehicleType[]
  vehicleTypesLoading?: boolean
  /** ROOT_ADMIN must pick a target branch; a branch ADMIN never sends one. */
  showBranchSelector: boolean
  branches?: Branch[]
  branchesLoading?: boolean
  /**
   * Root admin viewing as a branch: a new record goes to this branch, and the
   * selector shows it locked rather than offering a choice.
   */
  lockedBranchId?: string
}

/**
 * Register a vehicle, or edit an existing one.
 *
 * In edit mode the submitted body is a **diff** against the loaded vehicle
 * (`buildVehiclePatch`): untouched fields are omitted so the server keeps them,
 * and a field the user cleared is sent as an explicit `null` so the server
 * clears it. The branch is fixed once a vehicle exists, so it is only offered
 * while registering.
 */
export function VehicleFormDialog({
  open,
  onOpenChange,
  vehicle,
  vehicleTypes,
  vehicleTypesLoading,
  showBranchSelector,
  branches,
  branchesLoading,
  lockedBranchId,
}: VehicleFormDialogProps) {
  const isEdit = Boolean(vehicle)
  const requireBranch = showBranchSelector && !isEdit
  const [submitError, setSubmitError] = React.useState<string | null>(null)

  const schema = React.useMemo(() => buildSchema(requireBranch), [requireBranch])

  const {
    register,
    handleSubmit,
    reset,
    control,
    setError,
    setFocus,
    setValue,
    watch,
    formState: { errors },
  } = useForm<VehicleFormValues>({
    resolver: zodResolver(schema),
    defaultValues: emptyVehicleFormValues(),
  })

  // Seed the form whenever the dialog opens: from the loaded vehicle when
  // editing (verbatim, so untouched fields diff as unchanged), else blank.
  React.useEffect(() => {
    if (!open) return
    setSubmitError(null)
    // A root admin viewing as a branch starts on that branch.
    reset(
      vehicle
        ? vehicleToFormValues(vehicle)
        : { ...emptyVehicleFormValues(), branch_id: lockedBranchId ?? "" },
    )
  }, [open, vehicle, lockedBranchId, reset])

  const handleMutationError = (error: unknown) => {
    const message = getApiErrorMessage(error, "Could not save the vehicle.")

    // 409 — duplicate registration number. Surface it on the offending field.
    if (isConflictError(error)) {
      setError("registration_number", { type: "server", message })
      setFocus("registration_number")
      return
    }

    // 422 — validation, or an inactive/missing vehicle type or branch. Point at
    // the responsible field when the server names it.
    if (getApiErrorStatus(error) === 422) {
      if (requireBranch && /branch/i.test(message)) {
        setError("branch_id", { type: "server", message })
        return
      }
      if (/vehicle.?type/i.test(message)) {
        setError("vehicle_type_id", { type: "server", message })
        return
      }
    }

    setSubmitError(message)
  }

  const createVehicle = useCreateVehicle({
    onSuccess: (created) => {
      // Render what the server stored — it normalizes registration numbers.
      toast.success(`${created.registration_number} registered`)
      onOpenChange(false)
    },
    onError: handleMutationError,
  })

  const updateVehicle = useUpdateVehicle(vehicle?.id ?? "", {
    onSuccess: (updated) => {
      toast.success(`${updated.registration_number} updated`)
      onOpenChange(false)
    },
    onError: handleMutationError,
  })

  const isPending = createVehicle.isPending || updateVehicle.isPending

  const typeOptions = React.useMemo(
    () => vehicleTypes.map((type) => ({ label: type.name, value: type.id })),
    [vehicleTypes],
  )

  const branchOptions = React.useMemo(
    () => (branches ?? []).filter((branch) => branch.is_active).map((branch) => ({
      label: branch.name,
      value: branch.id,
    })),
    [branches],
  )

  const isActive = watch("is_active")

  const onSubmit = handleSubmit((values) => {
    setSubmitError(null)

    if (vehicle) {
      const patch = buildVehiclePatch(vehicle, values)
      if (isEmptyPatch(patch)) {
        toast.info("No changes to save")
        onOpenChange(false)
        return
      }
      updateVehicle.mutate(patch)
      return
    }

    createVehicle.mutate(
      buildVehicleCreate(values, { includeBranchId: showBranchSelector }),
    )
  })

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        // Don't allow closing mid-request.
        if (isPending) return
        onOpenChange(next)
      }}
    >
      <DialogContent showClose={!isPending} className="sm:max-w-xl">
        <DialogHeader>
          <DialogTitle>{isEdit ? "Edit vehicle" : "Register vehicle"}</DialogTitle>
          <DialogDescription>
            {isEdit
              ? "Only the fields you change are sent — anything you leave alone keeps its stored value."
              : "Add a vehicle to the fleet. Registration numbers are stored upper-cased without spaces."}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={onSubmit} className="grid gap-4" noValidate>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field
              label="Vehicle type"
              htmlFor="vehicle-type"
              error={errors.vehicle_type_id?.message}
              required
            >
              <Controller
                control={control}
                name="vehicle_type_id"
                render={({ field }) => (
                  <Select
                    id="vehicle-type"
                    items={typeOptions}
                    value={field.value || null}
                    onValueChange={field.onChange}
                    placeholder={typeSelectPlaceholder(vehicleTypesLoading, typeOptions.length, "vehicle")}
                    disabled={isPending || vehicleTypesLoading || typeOptions.length === 0}
                    aria-invalid={Boolean(errors.vehicle_type_id)}
                  />
                )}
              />
            </Field>

            <Field
              label="Registration number"
              htmlFor="vehicle-registration"
              error={errors.registration_number?.message}
              required
            >
              <Input
                id="vehicle-registration"
                placeholder="e.g. KA01AB1234"
                maxLength={MAX_REGISTRATION_LENGTH}
                autoCapitalize="characters"
                disabled={isPending}
                aria-invalid={Boolean(errors.registration_number)}
                {...register("registration_number")}
              />
            </Field>
          </div>

          {/* Branch: ROOT_ADMIN only, and only while registering — a vehicle
              can't be moved between branches. */}
          {requireBranch && (
            <Field
              label="Branch"
              htmlFor="vehicle-branch"
              error={errors.branch_id?.message}
              hint={lockedBranchId ? "Set by the branch you are viewing as." : undefined}
              required
            >
              <Controller
                control={control}
                name="branch_id"
                render={({ field }) => (
                  <Select
                    id="vehicle-branch"
                    items={branchOptions}
                    value={field.value || null}
                    onValueChange={field.onChange}
                    placeholder={branchesLoading ? "Loading branches…" : "Select a branch"}
                    disabled={isPending || branchesLoading || branchOptions.length === 0 || Boolean(lockedBranchId)}
                    aria-invalid={Boolean(errors.branch_id)}
                  />
                )}
              />
            </Field>
          )}

          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Make" htmlFor="vehicle-make" error={errors.make?.message}>
              <Input
                id="vehicle-make"
                placeholder="e.g. Honda"
                disabled={isPending}
                aria-invalid={Boolean(errors.make)}
                {...register("make")}
              />
            </Field>

            <Field label="Model" htmlFor="vehicle-model" error={errors.model?.message}>
              <Input
                id="vehicle-model"
                placeholder="e.g. Activa"
                disabled={isPending}
                aria-invalid={Boolean(errors.model)}
                {...register("model")}
              />
            </Field>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <Field
              label="EMI per month"
              htmlFor="vehicle-emi"
              error={errors.emi_per_month?.message}
              hint="SGD, e.g. 4500"
            >
              <Input
                id="vehicle-emi"
                inputMode="decimal"
                placeholder="0.00"
                disabled={isPending}
                aria-invalid={Boolean(errors.emi_per_month)}
                {...register("emi_per_month")}
              />
            </Field>

            <Field
              label="EMIs remaining"
              htmlFor="vehicle-emis-remaining"
              error={errors.emis_remaining?.message}
              hint="Whole months left to pay."
            >
              <Input
                id="vehicle-emis-remaining"
                inputMode="numeric"
                placeholder="0"
                disabled={isPending}
                aria-invalid={Boolean(errors.emis_remaining)}
                {...register("emis_remaining")}
              />
            </Field>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <Field
              label="Purchase date"
              htmlFor="vehicle-purchase-date"
              error={errors.purchase_date?.message}
            >
              <Input
                id="vehicle-purchase-date"
                type="date"
                disabled={isPending}
                aria-invalid={Boolean(errors.purchase_date)}
                {...register("purchase_date")}
              />
            </Field>

            <Field
              label="Last inspection"
              htmlFor="vehicle-last-inspection"
              error={errors.last_inspection_date?.message}
            >
              <Input
                id="vehicle-last-inspection"
                type="date"
                disabled={isPending}
                aria-invalid={Boolean(errors.last_inspection_date)}
                {...register("last_inspection_date")}
              />
            </Field>
          </div>

          <Field label="Notes" htmlFor="vehicle-notes" error={errors.notes?.message}>
            <Textarea
              id="vehicle-notes"
              placeholder="Optional note about this vehicle"
              maxLength={MAX_NOTES_LENGTH}
              disabled={isPending}
              aria-invalid={Boolean(errors.notes)}
              {...register("notes")}
            />
          </Field>

          {isEdit && (
            <div className="flex items-center gap-2">
              <Checkbox
                id="vehicle-active"
                checked={isActive}
                onCheckedChange={(checked) => setValue("is_active", checked === true)}
                disabled={isPending}
              />
              <Label htmlFor="vehicle-active" className="font-normal">
                Vehicle is active
              </Label>
            </div>
          )}

          {submitError && (
            <div
              className="flex items-start gap-2 rounded-lg bg-destructive/10 px-3 py-2 text-sm text-destructive"
              role="alert"
            >
              <AlertCircle className="mt-0.5 size-4 shrink-0" />
              <span>{submitError}</span>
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
              {isEdit ? "Save changes" : "Register vehicle"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
