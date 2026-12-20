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
import { Input } from "@/components/ui/input"
import { Select } from "@/components/ui/select"
import { Spinner } from "@/components/ui/spinner"
import { Textarea } from "@/components/ui/textarea"
import { Field } from "@/components/shared/field"
import { ReceiptPicker } from "@/components/petty-cash/receipt-picker"
import {
  useCreatePettyCashEntry,
  useUpdatePettyCashEntry,
  useUploadPettyCashReceipt,
} from "@/src/hooks/use-petty-cash"
import { getApiErrorMessage, getApiErrorStatus } from "@/src/lib/api/errors"
import { useCurrency } from "@/src/hooks/use-currency"
import {
  MAX_CATEGORY_LENGTH,
  MAX_DESCRIPTION_LENGTH,
  MAX_REFERENCE_NO_LENGTH,
} from "@/src/lib/petty-cash/format"
import {
  buildPettyCashEntryCreate,
  buildPettyCashEntryPatch,
  emptyPettyCashEntryFormValues,
  isEmptyPatch,
  pettyCashEntryToFormValues,
  type PettyCashEntryFormValues,
} from "@/src/lib/petty-cash/patch"
import type { Branch } from "@/src/types/domain"
import {
  PETTY_CASH_ENTRY_TYPE_LABELS,
  type PettyCashEntry,
} from "@/src/types/petty-cash"

/** Required `YYYY-MM-DD`. */
const dateString = z
  .string()
  .trim()
  .min(1, "Entry date is required")
  .refine((value) => /^\d{4}-\d{2}-\d{2}$/.test(value), "Use YYYY-MM-DD")

/**
 * The amount, strictly greater than zero with at most 2 decimal places. Kept as a
 * string: `amount` is a Decimal on the server and travels as a string, so parsing
 * it to a float here would risk sending back a different value.
 */
const amountString = z
  .string()
  .trim()
  .min(1, "Amount is required")
  .refine(
    (value) => /^\d+(\.\d{1,2})?$/.test(value),
    "Enter an amount with up to 2 decimal places",
  )
  .refine((value) => Number(value) > 0, "Amount must be more than zero")

/**
 * The branch field is required for a ROOT_ADMIN and must not exist at all for a
 * branch ADMIN, so the schema is built per role.
 */
function buildSchema(requireBranch: boolean) {
  return z
    .object({
      entry_type: z.enum(["CREDIT", "DEBIT"]),
      amount: amountString,
      branch_id: z.string().optional(),
      category: z
        .string()
        .trim()
        .max(MAX_CATEGORY_LENGTH, `Use at most ${MAX_CATEGORY_LENGTH} characters`),
      description: z
        .string()
        .trim()
        .max(MAX_DESCRIPTION_LENGTH, `Use at most ${MAX_DESCRIPTION_LENGTH} characters`),
      reference_no: z
        .string()
        .trim()
        .max(
          MAX_REFERENCE_NO_LENGTH,
          `Use at most ${MAX_REFERENCE_NO_LENGTH} characters`,
        ),
      entry_date: dateString,
    })
    .superRefine((values, ctx) => {
      if (requireBranch && !values.branch_id) {
        ctx.addIssue({
          code: "custom",
          path: ["branch_id"],
          message: "Select a branch — it is required when posting as root admin",
        })
      }
    })
}

const TYPE_OPTIONS = [
  {
    value: "DEBIT",
    label: `${PETTY_CASH_ENTRY_TYPE_LABELS.DEBIT} — cash spent`,
  },
  {
    value: "CREDIT",
    label: `${PETTY_CASH_ENTRY_TYPE_LABELS.CREDIT} — cash added`,
  },
]

interface PettyCashFormDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  /** Provide an entry to correct (PATCH); omit to record a new one (POST). */
  entry?: PettyCashEntry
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
 * Record a petty cash movement, or correct an existing one.
 *
 * In edit mode the submitted body is a **diff** against the loaded entry
 * (`buildPettyCashEntryPatch`): untouched fields are omitted so the server keeps
 * them, and a field the user cleared is sent as an explicit `null` so the server
 * clears it. The branch is fixed once an entry exists — moving it would rewrite
 * two balances — so it is only offered while recording.
 */
export function PettyCashFormDialog({
  open,
  onOpenChange,
  entry,
  showBranchSelector,
  branches,
  branchesLoading,
  lockedBranchId,
}: PettyCashFormDialogProps) {
  const isEdit = Boolean(entry)
  const requireBranch = showBranchSelector && !isEdit
  const [submitError, setSubmitError] = React.useState<string | null>(null)
  const [receiptFile, setReceiptFile] = React.useState<File | null>(null)
  const [receiptError, setReceiptError] = React.useState<string | null>(null)

  const schema = React.useMemo(() => buildSchema(requireBranch), [requireBranch])

  const {
    register,
    handleSubmit,
    reset,
    control,
    setError,
    setFocus,
    watch,
    formState: { errors },
  } = useForm<PettyCashEntryFormValues>({
    resolver: zodResolver(schema),
    defaultValues: emptyPettyCashEntryFormValues(),
  })

  // Seed the form whenever the dialog opens: from the loaded entry when editing
  // (verbatim, so untouched fields diff as unchanged), else blank with today's
  // date.
  React.useEffect(() => {
    if (!open) return
    setSubmitError(null)
    setReceiptFile(null)
    setReceiptError(null)
    // A root admin viewing as a branch starts on that branch.
    reset(
      entry
        ? pettyCashEntryToFormValues(entry)
        : { ...emptyPettyCashEntryFormValues(), branch_id: lockedBranchId ?? "" },
    )
  }, [open, entry, lockedBranchId, reset])

  const handleMutationError = (error: unknown) => {
    const message = getApiErrorMessage(error, "Could not save the petty cash entry.")

    // 422 — validation, or a missing/unknown branch. Point at the responsible
    // field when the server names it.
    if (getApiErrorStatus(error) === 422) {
      if (requireBranch && /branch/i.test(message)) {
        setError("branch_id", { type: "server", message })
        return
      }
      if (/amount/i.test(message)) {
        setError("amount", { type: "server", message })
        setFocus("amount")
        return
      }
    }

    setSubmitError(message)
  }

  const uploadReceipt = useUploadPettyCashReceipt()

  /**
   * After the entry itself is saved: upload the picked receipt, if any, then
   * close. A failed upload keeps the saved entry and says where to retry.
   * `savedMessage` is null when only the receipt changed.
   */
  const finishWithReceipt = (entryId: string, savedMessage: string | null) => {
    if (!receiptFile) {
      if (savedMessage) toast.success(savedMessage)
      onOpenChange(false)
      return
    }
    uploadReceipt.mutate(
      { id: entryId, file: receiptFile },
      {
        onSuccess: () => {
          toast.success(savedMessage ? `${savedMessage}, receipt attached` : "Receipt attached")
          onOpenChange(false)
        },
        onError: (error) => {
          const reason = getApiErrorMessage(error, "upload failed")
          if (!savedMessage) {
            // Nothing else was saved, so stay open and let the user retry.
            setReceiptError(`The receipt didn't upload: ${reason}`)
            return
          }
          toast.error(
            `${savedMessage}, but the receipt didn't upload: ${reason} Attach it from the entry page.`,
          )
          onOpenChange(false)
        },
      },
    )
  }

  const createEntry = useCreatePettyCashEntry({
    onSuccess: (created) => {
      // Render what the server stored, not what was typed.
      finishWithReceipt(
        created.id,
        created.entry_type === "CREDIT"
          ? `${money(created.amount, created.branch_id)} added to the float`
          : `${money(created.amount, created.branch_id)} recorded as spent`,
      )
    },
    onError: handleMutationError,
  })

  const updateEntry = useUpdatePettyCashEntry(entry?.id ?? "", {
    onSuccess: (updated) => finishWithReceipt(updated.id, "Petty cash entry updated"),
    onError: handleMutationError,
  })

  const isPending = createEntry.isPending || updateEntry.isPending || uploadReceipt.isPending

  const branchOptions = React.useMemo(
    () =>
      (branches ?? [])
        .filter((branch) => branch.is_active)
        .map((branch) => ({ label: branch.name, value: branch.id })),
    [branches],
  )

  const entryType = watch("entry_type")
  const watchedBranchId = watch("branch_id")
  const { currencyOf, money } = useCurrency()

  const onSubmit = handleSubmit((values) => {
    setSubmitError(null)
    if (receiptError) return

    if (entry) {
      const patch = buildPettyCashEntryPatch(entry, values)
      if (isEmptyPatch(patch)) {
        if (receiptFile) {
          finishWithReceipt(entry.id, null)
          return
        }
        toast.info("No changes to save")
        onOpenChange(false)
        return
      }
      updateEntry.mutate(patch)
      return
    }

    createEntry.mutate(
      buildPettyCashEntryCreate(values, { includeBranchId: showBranchSelector }),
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
          <DialogTitle>{isEdit ? "Correct entry" : "Record movement"}</DialogTitle>
          <DialogDescription>
            {isEdit
              ? "Only the fields you change are sent — anything you leave alone keeps its stored value. Changing the amount or direction moves the branch balance."
              : "A credit tops up this branch's float; a debit records a spend against it."}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={onSubmit} className="grid gap-4" noValidate>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field
              label="Movement"
              htmlFor="petty-cash-entry-type"
              error={errors.entry_type?.message}
              required
              hint={
                entryType === "CREDIT"
                  ? "Adds to the float."
                  : "Spends from the float."
              }
            >
              <Controller
                control={control}
                name="entry_type"
                render={({ field }) => (
                  <Select
                    id="petty-cash-entry-type"
                    items={TYPE_OPTIONS}
                    value={field.value}
                    onValueChange={field.onChange}
                    disabled={isPending}
                    aria-invalid={Boolean(errors.entry_type)}
                  />
                )}
              />
            </Field>

            <Field
              label="Amount"
              htmlFor="petty-cash-amount"
              error={errors.amount?.message}
              required
              hint={`${currencyOf(watchedBranchId || entry?.branch_id) ?? "Amount"}, e.g. 1250.50`}
            >
              <Input
                id="petty-cash-amount"
                inputMode="decimal"
                placeholder="0.00"
                disabled={isPending}
                aria-invalid={Boolean(errors.amount)}
                {...register("amount")}
              />
            </Field>
          </div>

          {/* Branch: ROOT_ADMIN only, and only while recording — an entry can't
              be moved between branches. */}
          {requireBranch && (
            <Field
              label="Branch"
              htmlFor="petty-cash-branch"
              error={errors.branch_id?.message}
              hint={lockedBranchId ? "Set by the branch you are viewing as." : undefined}
              required
            >
              <Controller
                control={control}
                name="branch_id"
                render={({ field }) => (
                  <Select
                    id="petty-cash-branch"
                    items={branchOptions}
                    value={field.value || null}
                    onValueChange={field.onChange}
                    placeholder={
                      branchesLoading ? "Loading branches…" : "Select a branch"
                    }
                    disabled={isPending || branchesLoading || branchOptions.length === 0 || Boolean(lockedBranchId)}
                    aria-invalid={Boolean(errors.branch_id)}
                  />
                )}
              />
            </Field>
          )}

          <div className="grid gap-4 sm:grid-cols-2">
            <Field
              label="Entry date"
              htmlFor="petty-cash-entry-date"
              error={errors.entry_date?.message}
              required
              hint="When the cash actually moved."
            >
              <Input
                id="petty-cash-entry-date"
                type="date"
                disabled={isPending}
                aria-invalid={Boolean(errors.entry_date)}
                {...register("entry_date")}
              />
            </Field>

            <Field
              label="Category"
              htmlFor="petty-cash-category"
              error={errors.category?.message}
              hint="Optional, e.g. fuel, stationery."
            >
              <Input
                id="petty-cash-category"
                placeholder="e.g. fuel"
                maxLength={MAX_CATEGORY_LENGTH}
                disabled={isPending}
                aria-invalid={Boolean(errors.category)}
                {...register("category")}
              />
            </Field>
          </div>

          <Field
            label="Reference no."
            htmlFor="petty-cash-reference"
            error={errors.reference_no?.message}
            hint="Optional voucher or bill number."
          >
            <Input
              id="petty-cash-reference"
              placeholder="e.g. VCH-1042"
              maxLength={MAX_REFERENCE_NO_LENGTH}
              disabled={isPending}
              aria-invalid={Boolean(errors.reference_no)}
              {...register("reference_no")}
            />
          </Field>

          <Field
            label="Description"
            htmlFor="petty-cash-description"
            error={errors.description?.message}
          >
            <Textarea
              id="petty-cash-description"
              placeholder="Optional note about this movement"
              maxLength={MAX_DESCRIPTION_LENGTH}
              disabled={isPending}
              aria-invalid={Boolean(errors.description)}
              {...register("description")}
            />
          </Field>

          <ReceiptPicker
            id="petty-cash-receipt"
            file={receiptFile}
            onFileChange={(file, error) => {
              setReceiptFile(file)
              setReceiptError(error)
            }}
            error={receiptError}
            disabled={isPending}
            currentFilename={entry?.receipt_filename}
          />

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
            <Button type="submit" disabled={isPending || Boolean(receiptError)}>
              {isPending && <Spinner />}
              {isEdit ? "Save changes" : "Record movement"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
