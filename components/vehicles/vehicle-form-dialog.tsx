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
import {
  AttachmentsEditor,
  useUploadPendingAttachments,
  type PendingAttachment,
} from "@/components/shared/attachments-editor"
import { useCurrency } from "@/src/hooks/use-currency"
import { typeNameLookup } from "@/src/lib/format"
import { Spinner } from "@/components/ui/spinner"
import { Textarea } from "@/components/ui/textarea"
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

const TYPE_LIST_ID = "vehicle-type-options"

/** Optional `YYYY-MM-DD`. */
const dateString = z
  .string()
  .trim()
  .refine((value) => value === "" || /^\d{4}-\d{2}-\d{2}$/.test(value), "Use YYYY-MM-DD")

/**
 * Optional decimal amount, `>= 0` with at most 2 decimal places. Kept as a
 * string: money is a Decimal on the server and travels as a string, so parsing
 * it to a float here would risk sending back a different value.
 */
const moneyString = z
  .string()
  .trim()
  .refine(
    (value) => value === "" || /^\d+(\.\d{1,2})?$/.test(value),
    "Enter 0 or more, with up to 2 decimal places",
  )

function optionalText(max: number) {
  return z.string().trim().max(max, `Use at most ${max} characters`)
}

/**
 * The branch field is required for a ROOT_ADMIN and must not exist at all for a
 * branch ADMIN, so the schema is built per role.
 */
function buildSchema(requireBranch: boolean) {
  return z
    .object({
      vehicle_type_name: z
        .string()
        .trim()
        .min(1, "Enter or pick a vehicle type")
        .max(60, "Use at most 60 characters"),
      registration_number: z
        .string()
        .trim()
        .min(1, "Vehicle number is required")
        .max(MAX_REGISTRATION_LENGTH, `Use at most ${MAX_REGISTRATION_LENGTH} characters`),
      branch_id: z.string().optional(),
      make: optionalText(60),
      model: optionalText(60),
      purchase_date: dateString,
      monthly_installment: moneyString,
      loan_remaining: moneyString,
      last_inspection_date: dateString,
      iu_label_no: optionalText(32),
      road_tax_expiry: dateString,
      insurer: optionalText(120),
      insurance_policy_no: optionalText(64),
      insurance_expiry: dateString,
      season_parking: z.boolean(),
      season_parking_location: optionalText(200),
      season_parking_start: dateString,
      season_parking_end: dateString,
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
      const { season_parking, season_parking_start: start, season_parking_end: end } = values
      if (season_parking && start && end && end < start) {
        ctx.addIssue({
          code: "custom",
          path: ["season_parking_end"],
          message: "The end must be on or after the start",
        })
      }
    })
}

type InputName = Exclude<
  keyof VehicleFormValues,
  "branch_id" | "season_parking" | "is_active" | "notes"
>

interface InputDef {
  name: InputName
  label: string
  type?: "date"
  money?: boolean
  placeholder?: string
}

const LOAN_FIELDS: readonly InputDef[] = [
  { name: "monthly_installment", label: "Monthly installment", money: true },
  { name: "loan_remaining", label: "Loan remaining", money: true },
]

const ROAD_FIELDS: readonly InputDef[] = [
  { name: "iu_label_no", label: "IU label no.", placeholder: "e.g. 1234567890" },
  { name: "road_tax_expiry", label: "Road tax expiry", type: "date" },
  { name: "purchase_date", label: "Purchase date", type: "date" },
  { name: "last_inspection_date", label: "Last inspection", type: "date" },
]

const INSURANCE_FIELDS: readonly InputDef[] = [
  { name: "insurer", label: "Insurer", placeholder: "e.g. NTUC Income" },
  { name: "insurance_policy_no", label: "Insurance policy no." },
  { name: "insurance_expiry", label: "Insurance expiry", type: "date" },
]

const SEASON_PARKING_FIELDS: readonly InputDef[] = [
  { name: "season_parking_location", label: "Season parking location", placeholder: "e.g. Blk 5 Jurong carpark" },
  { name: "season_parking_start", label: "Season parking start", type: "date" },
  { name: "season_parking_end", label: "Season parking end", type: "date" },
]

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <fieldset className="grid gap-3">
      <legend className="mb-1 text-xs font-semibold tracking-wide text-sea uppercase">{title}</legend>
      {children}
    </fieldset>
  )
}

interface VehicleFormDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  /** Provide a vehicle to edit (PATCH); omit to register a new one (POST). */
  vehicle?: Vehicle
  /**
   * Active types, offered as suggestions. The user can also type a new type,
   * which is added to the shared list.
   */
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
  const [pending, setPending] = React.useState<PendingAttachment[]>([])
  const [uploading, setUploading] = React.useState(false)
  const uploadPending = useUploadPendingAttachments("vehicles")
  const typeName = typeNameLookup(vehicleTypes)
  const currentTypeName = vehicle ? typeName(vehicle.vehicle_type_id) : ""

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
    setPending([])
    reset(
      vehicle
        ? vehicleToFormValues(vehicle, currentTypeName === "—" ? "" : currentTypeName)
        : { ...emptyVehicleFormValues(), branch_id: lockedBranchId ?? "" },
    )
    // Seed once per opening; the type name resolves from the already-loaded list.
    // eslint-disable-next-line react-hooks/exhaustive-deps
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
        setError("vehicle_type_name", { type: "server", message })
        return
      }
    }

    setSubmitError(message)
  }

  const createVehicle = useCreateVehicle({
    onSuccess: async (created) => {
      if (pending.length) {
        setUploading(true)
        const failed = await uploadPending(created.id, pending).finally(() => setUploading(false))
        if (failed.length) {
          toast.error(
            `${created.registration_number} was registered, but ${failed.join(", ")} could not be attached. Attach ${failed.length === 1 ? "it" : "them"} again from the vehicle's page.`,
          )
          onOpenChange(false)
          return
        }
      }
      // Render what the server stored — it normalizes vehicle numbers.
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

  const isPending = createVehicle.isPending || updateVehicle.isPending || uploading
  const { currencyOf } = useCurrency()
  const currency = currencyOf(watch("branch_id") || vehicle?.branch_id || lockedBranchId)

  const branchOptions = React.useMemo(
    () => (branches ?? []).filter((branch) => branch.is_active).map((branch) => ({
      label: branch.name,
      value: branch.id,
    })),
    [branches],
  )

  const isActive = watch("is_active")
  const seasonParking = watch("season_parking")

  const inputs = (defs: readonly InputDef[], columns = "sm:grid-cols-2") => (
    <div className={`grid gap-4 ${columns}`}>
      {defs.map((def) => {
        const id = `vehicle-${def.name.replaceAll("_", "-")}`
        const error = errors[def.name]?.message
        return (
          <Field
            key={def.name}
            label={def.label}
            htmlFor={id}
            error={error}
            hint={def.money && currency ? `In ${currency}` : undefined}
          >
            <Input
              id={id}
              type={def.type ?? "text"}
              inputMode={def.money ? "decimal" : undefined}
              placeholder={def.money ? "0.00" : def.placeholder}
              disabled={isPending}
              aria-invalid={Boolean(error)}
              {...register(def.name)}
            />
          </Field>
        )
      })}
    </div>
  )

  const onSubmit = handleSubmit((values) => {
    setSubmitError(null)

    if (vehicle) {
      const patch = buildVehiclePatch(vehicle, values, currentTypeName)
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
      <DialogContent showClose={!isPending} className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>{isEdit ? "Edit vehicle" : "Register vehicle"}</DialogTitle>
          <DialogDescription>
            {isEdit
              ? "Only the fields you change are sent — anything you leave alone keeps its stored value."
              : "Add a vehicle to the fleet. Vehicle numbers are stored upper-cased without spaces."}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={onSubmit} className="grid gap-4" noValidate>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field
              label="Vehicle type"
              htmlFor="vehicle-type"
              error={errors.vehicle_type_name?.message}
              hint={vehicleTypesLoading ? "Loading types…" : "Pick one or type a new type."}
              required
            >
              <Input
                id="vehicle-type"
                list={TYPE_LIST_ID}
                placeholder="e.g. lorry"
                maxLength={60}
                autoComplete="off"
                disabled={isPending}
                aria-invalid={Boolean(errors.vehicle_type_name)}
                {...register("vehicle_type_name")}
              />
              <datalist id={TYPE_LIST_ID}>
                {vehicleTypes.map((type) => (
                  <option key={type.id} value={type.name} />
                ))}
              </datalist>
            </Field>

            <Field
              label="Vehicle number"
              htmlFor="vehicle-registration"
              error={errors.registration_number?.message}
              required
            >
              <Input
                id="vehicle-registration"
                placeholder="e.g. SGX1234A"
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

          <Section title="Loan">{inputs(LOAN_FIELDS)}</Section>

          <Section title="Road tax & dates">{inputs(ROAD_FIELDS)}</Section>

          <Section title="Insurance">{inputs(INSURANCE_FIELDS, "sm:grid-cols-3")}</Section>

          <Section title="Season parking">
            <div className="flex items-center gap-2">
              <Checkbox
                id="vehicle-season-parking"
                checked={seasonParking}
                onCheckedChange={(checked) => setValue("season_parking", checked === true)}
                disabled={isPending}
              />
              <Label htmlFor="vehicle-season-parking" className="font-normal">
                Has season parking
              </Label>
            </div>
            {seasonParking && inputs(SEASON_PARKING_FIELDS, "sm:grid-cols-3")}
          </Section>

          <Section title="Documents">
            <AttachmentsEditor
              owner="vehicles"
              ownerId={vehicle?.id}
              pending={pending}
              onPendingChange={setPending}
              disabled={isPending}
              idPrefix="vehicle-docs"
            />
          </Section>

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
