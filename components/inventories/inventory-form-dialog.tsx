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
import { useCreateInventoryItem, useUpdateInventoryItem } from "@/src/hooks/use-inventories"
import {
  getApiErrorMessage,
  getApiErrorStatus,
  isConflictError,
} from "@/src/lib/api/errors"
import {
  MAX_ITEM_CODE_LENGTH,
  MAX_ITEM_NAME_LENGTH,
  MAX_MAKE_MODEL_LENGTH,
  MAX_NOTES_LENGTH,
  MAX_UNIT_LENGTH,
} from "@/src/lib/inventories/format"
import {
  buildInventoryItemCreate,
  buildInventoryItemPatch,
  emptyInventoryItemFormValues,
  inventoryItemToFormValues,
  isEmptyPatch,
  type InventoryItemFormValues,
} from "@/src/lib/inventories/patch"
import type { Branch } from "@/src/types/domain"
import type { InventoryItem, InventoryType } from "@/src/types/inventory"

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
      inventory_type_id: z.string().min(1, "Select an inventory type"),
      item_code: z
        .string()
        .trim()
        .min(1, "Item code is required")
        .max(MAX_ITEM_CODE_LENGTH, `Use at most ${MAX_ITEM_CODE_LENGTH} characters`),
      name: z
        .string()
        .trim()
        .min(1, "Name is required")
        .max(MAX_ITEM_NAME_LENGTH, `Use at most ${MAX_ITEM_NAME_LENGTH} characters`),
      branch_id: z.string().optional(),
      make: z
        .string()
        .trim()
        .max(MAX_MAKE_MODEL_LENGTH, `Use at most ${MAX_MAKE_MODEL_LENGTH} characters`),
      model: z
        .string()
        .trim()
        .max(MAX_MAKE_MODEL_LENGTH, `Use at most ${MAX_MAKE_MODEL_LENGTH} characters`),
      quantity: countString,
      unit: z
        .string()
        .trim()
        .max(MAX_UNIT_LENGTH, `Use at most ${MAX_UNIT_LENGTH} characters`),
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

interface InventoryFormDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  /** Provide an item to edit (PATCH); omit to register a new one (POST). */
  item?: InventoryItem
  /** Active types only — an item cannot be registered against an inactive type. */
  inventoryTypes: InventoryType[]
  inventoryTypesLoading?: boolean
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
 * Register an inventory item, or edit an existing one.
 *
 * In edit mode the submitted body is a **diff** against the loaded item
 * (`buildInventoryItemPatch`): untouched fields are omitted so the server keeps
 * them, and a field the user cleared is sent as an explicit `null` so the server
 * clears it. The branch is fixed once an item exists, so it is only offered while
 * registering.
 */
export function InventoryFormDialog({
  open,
  onOpenChange,
  item,
  inventoryTypes,
  inventoryTypesLoading,
  showBranchSelector,
  branches,
  branchesLoading,
  lockedBranchId,
}: InventoryFormDialogProps) {
  const isEdit = Boolean(item)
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
  } = useForm<InventoryItemFormValues>({
    resolver: zodResolver(schema),
    defaultValues: emptyInventoryItemFormValues(),
  })

  // Seed the form whenever the dialog opens: from the loaded item when editing
  // (verbatim, so untouched fields diff as unchanged), else blank.
  React.useEffect(() => {
    if (!open) return
    setSubmitError(null)
    // A root admin viewing as a branch starts on that branch.
    reset(
      item
        ? inventoryItemToFormValues(item)
        : { ...emptyInventoryItemFormValues(), branch_id: lockedBranchId ?? "" },
    )
  }, [open, item, lockedBranchId, reset])

  const handleMutationError = (error: unknown) => {
    const message = getApiErrorMessage(error, "Could not save the inventory item.")

    // 409 — duplicate item code. Surface it on the offending field.
    if (isConflictError(error)) {
      setError("item_code", { type: "server", message })
      setFocus("item_code")
      return
    }

    // 422 — validation, or an inactive/missing inventory type or branch. Point at
    // the responsible field when the server names it.
    if (getApiErrorStatus(error) === 422) {
      if (requireBranch && /branch/i.test(message)) {
        setError("branch_id", { type: "server", message })
        return
      }
      if (/inventory.?type/i.test(message)) {
        setError("inventory_type_id", { type: "server", message })
        return
      }
    }

    setSubmitError(message)
  }

  const createItem = useCreateInventoryItem({
    onSuccess: (created) => {
      // Render what the server stored.
      toast.success(`${created.item_code} registered`)
      onOpenChange(false)
    },
    onError: handleMutationError,
  })

  const updateItem = useUpdateInventoryItem(item?.id ?? "", {
    onSuccess: (updated) => {
      toast.success(`${updated.item_code} updated`)
      onOpenChange(false)
    },
    onError: handleMutationError,
  })

  const isPending = createItem.isPending || updateItem.isPending

  const typeOptions = React.useMemo(
    () => inventoryTypes.map((type) => ({ label: type.name, value: type.id })),
    [inventoryTypes],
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

    if (item) {
      const patch = buildInventoryItemPatch(item, values)
      if (isEmptyPatch(patch)) {
        toast.info("No changes to save")
        onOpenChange(false)
        return
      }
      updateItem.mutate(patch)
      return
    }

    createItem.mutate(
      buildInventoryItemCreate(values, { includeBranchId: showBranchSelector }),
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
          <DialogTitle>{isEdit ? "Edit item" : "Register item"}</DialogTitle>
          <DialogDescription>
            {isEdit
              ? "Only the fields you change are sent — anything you leave alone keeps its stored value."
              : "Add an item to this branch's inventory. Item codes must be unique within the branch."}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={onSubmit} className="grid gap-4" noValidate>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field
              label="Inventory type"
              htmlFor="inventory-type"
              error={errors.inventory_type_id?.message}
              required
            >
              <Controller
                control={control}
                name="inventory_type_id"
                render={({ field }) => (
                  <Select
                    id="inventory-type"
                    items={typeOptions}
                    value={field.value || null}
                    onValueChange={field.onChange}
                    placeholder={typeSelectPlaceholder(inventoryTypesLoading, typeOptions.length, "inventory")}
                    disabled={isPending || inventoryTypesLoading || typeOptions.length === 0}
                    aria-invalid={Boolean(errors.inventory_type_id)}
                  />
                )}
              />
            </Field>

            <Field
              label="Item code"
              htmlFor="inventory-item-code"
              error={errors.item_code?.message}
              required
            >
              <Input
                id="inventory-item-code"
                placeholder="e.g. TOOL-014"
                maxLength={MAX_ITEM_CODE_LENGTH}
                disabled={isPending}
                aria-invalid={Boolean(errors.item_code)}
                {...register("item_code")}
              />
            </Field>
          </div>

          <Field
            label="Name"
            htmlFor="inventory-name"
            error={errors.name?.message}
            required
          >
            <Input
              id="inventory-name"
              placeholder="e.g. Impact drill"
              maxLength={MAX_ITEM_NAME_LENGTH}
              disabled={isPending}
              aria-invalid={Boolean(errors.name)}
              {...register("name")}
            />
          </Field>

          {/* Branch: ROOT_ADMIN only, and only while registering — an item
              can't be moved between branches. */}
          {requireBranch && (
            <Field
              label="Branch"
              htmlFor="inventory-branch"
              error={errors.branch_id?.message}
              hint={lockedBranchId ? "Set by the branch you are viewing as." : undefined}
              required
            >
              <Controller
                control={control}
                name="branch_id"
                render={({ field }) => (
                  <Select
                    id="inventory-branch"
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
            <Field label="Make" htmlFor="inventory-make" error={errors.make?.message}>
              <Input
                id="inventory-make"
                placeholder="e.g. Bosch"
                maxLength={MAX_MAKE_MODEL_LENGTH}
                disabled={isPending}
                aria-invalid={Boolean(errors.make)}
                {...register("make")}
              />
            </Field>

            <Field label="Model" htmlFor="inventory-model" error={errors.model?.message}>
              <Input
                id="inventory-model"
                placeholder="e.g. GSB 600"
                maxLength={MAX_MAKE_MODEL_LENGTH}
                disabled={isPending}
                aria-invalid={Boolean(errors.model)}
                {...register("model")}
              />
            </Field>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <Field
              label="Quantity"
              htmlFor="inventory-quantity"
              error={errors.quantity?.message}
              hint="Whole units in stock. Defaults to 1."
            >
              <Input
                id="inventory-quantity"
                inputMode="numeric"
                placeholder="1"
                disabled={isPending}
                aria-invalid={Boolean(errors.quantity)}
                {...register("quantity")}
              />
            </Field>

            <Field
              label="Unit"
              htmlFor="inventory-unit"
              error={errors.unit?.message}
              hint="Optional, e.g. pcs, box, litre."
            >
              <Input
                id="inventory-unit"
                placeholder="e.g. pcs"
                maxLength={MAX_UNIT_LENGTH}
                disabled={isPending}
                aria-invalid={Boolean(errors.unit)}
                {...register("unit")}
              />
            </Field>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <Field
              label="EMI per month"
              htmlFor="inventory-emi"
              error={errors.emi_per_month?.message}
              hint="SGD, e.g. 4500"
            >
              <Input
                id="inventory-emi"
                inputMode="decimal"
                placeholder="0.00"
                disabled={isPending}
                aria-invalid={Boolean(errors.emi_per_month)}
                {...register("emi_per_month")}
              />
            </Field>

            <Field
              label="EMIs remaining"
              htmlFor="inventory-emis-remaining"
              error={errors.emis_remaining?.message}
              hint="Whole months left to pay."
            >
              <Input
                id="inventory-emis-remaining"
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
              htmlFor="inventory-purchase-date"
              error={errors.purchase_date?.message}
            >
              <Input
                id="inventory-purchase-date"
                type="date"
                disabled={isPending}
                aria-invalid={Boolean(errors.purchase_date)}
                {...register("purchase_date")}
              />
            </Field>

            <Field
              label="Last inspection"
              htmlFor="inventory-last-inspection"
              error={errors.last_inspection_date?.message}
            >
              <Input
                id="inventory-last-inspection"
                type="date"
                disabled={isPending}
                aria-invalid={Boolean(errors.last_inspection_date)}
                {...register("last_inspection_date")}
              />
            </Field>
          </div>

          <Field label="Notes" htmlFor="inventory-notes" error={errors.notes?.message}>
            <Textarea
              id="inventory-notes"
              placeholder="Optional note about this item"
              maxLength={MAX_NOTES_LENGTH}
              disabled={isPending}
              aria-invalid={Boolean(errors.notes)}
              {...register("notes")}
            />
          </Field>

          {isEdit && (
            <div className="flex items-center gap-2">
              <Checkbox
                id="inventory-active"
                checked={isActive}
                onCheckedChange={(checked) => setValue("is_active", checked === true)}
                disabled={isPending}
              />
              <Label htmlFor="inventory-active" className="font-normal">
                Item is active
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
              {isEdit ? "Save changes" : "Register item"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
