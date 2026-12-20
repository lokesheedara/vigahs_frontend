"use client"

import * as React from "react"
import { AlertCircle } from "lucide-react"
import { toast } from "sonner"

import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Select, type SelectOption } from "@/components/ui/select"
import { Spinner } from "@/components/ui/spinner"
import { Textarea } from "@/components/ui/textarea"
import { Field } from "@/components/shared/field"
import { RegisterFields } from "@/components/invoices/register/register-fields"
import {
  AttachmentsEditor,
  useUploadPendingAttachments,
  type PendingAttachment,
} from "@/components/shared/attachments-editor"
import { useCurrency } from "@/src/hooks/use-currency"
import {
  useCreateInvoiceEntry,
  useUpdateInvoiceEntry,
} from "@/src/hooks/use-invoice-entries"
import { getApiErrorMessage, getApiErrorStatus } from "@/src/lib/api/errors"
import { todayISO } from "@/src/lib/format"
import {
  MAX_REMARKS_LENGTH,
  type ValidusFormValues,
  buildInvoiceEntryCreate,
  buildInvoiceEntryPatch,
  emptyInvoiceEntryFormValues,
  hasErrors,
  invoiceEntryToFormValues,
  isEmptyPatch,
  validateInvoiceEntryForm,
  type FormErrors,
  type InvoiceEntryFormValues,
} from "@/src/lib/invoice-register/form"
import type { Branch } from "@/src/types/domain"
import type { InvoiceEntry } from "@/src/types/invoice-entry"

const ID_PREFIX = "invoice-entry"

/** Validus factoring inputs, in the order the money moves. */
const VALIDUS_INPUTS: { field: keyof ValidusFormValues; label: string; date?: boolean }[] = [
  { field: "validus_first_payment", label: "1st payment after factoring" },
  { field: "validus_payment_date", label: "Date paid", date: true },
  { field: "validus_disbursal_fee", label: "Disbursal fee" },
  { field: "validus_repaid_amount", label: "Amount paid back to Validus" },
  { field: "final_amount_received", label: "Final amount received" },
]

interface EntryFormDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  /** Provide to edit (PATCH); omit to add a new line (POST). */
  entry?: InvoiceEntry
  /** Year being viewed — a new entry defaults to today if it's this year. */
  year: number
  /**
   * Branch a root admin's new entry is pinned to (viewing as a branch). For a
   * branch ADMIN leave undefined: the server uses their own branch.
   */
  lockedBranchId?: string
  /** Root company view: the user picks the branch for a new entry. */
  showBranchSelector: boolean
  branches: Branch[]
}

/** Today when viewing the current year, else 1 Jan of the viewed year. */
function defaultDate(year: number): string {
  const today = todayISO()
  return today.startsWith(`${year}-`) ? today : `${year}-01-01`
}

/**
 * Add or correct a register line. Edits send only the changed fields; the
 * branch is fixed once a line exists. Give each opening a new `key` so the
 * form re-seeds from `entry`.
 */
export function EntryFormDialog({
  open,
  onOpenChange,
  entry,
  year,
  lockedBranchId,
  showBranchSelector,
  branches,
}: EntryFormDialogProps) {
  const isEdit = Boolean(entry)
  const requireBranch = showBranchSelector && !isEdit
  // Seeded once per mount: the parent gives each opening a fresh `key`.
  const [values, setValues] = React.useState<InvoiceEntryFormValues>(() =>
    entry ? invoiceEntryToFormValues(entry) : emptyInvoiceEntryFormValues(defaultDate(year)),
  )
  const [errors, setErrors] = React.useState<FormErrors<InvoiceEntryFormValues>>({})
  const [submitError, setSubmitError] = React.useState<string | null>(null)
  const [pending, setPending] = React.useState<PendingAttachment[]>([])
  const [uploading, setUploading] = React.useState(false)
  const uploadPending = useUploadPendingAttachments("invoice-entries")
  const { currencyOf } = useCurrency()
  const currency = currencyOf(entry?.branch_id ?? (values.branch_id || lockedBranchId))

  const handleError = (error: unknown) => {
    const message = getApiErrorMessage(error, "Could not save the invoice.")
    // A duplicate invoice number is a 409 — show it on the field.
    if (getApiErrorStatus(error) === 409 && /invoice number/i.test(message)) {
      setErrors((prev) => ({ ...prev, invoice_no: message }))
      return
    }
    setSubmitError(message)
  }

  const close = () => onOpenChange(false)
  const create = useCreateInvoiceEntry({
    onSuccess: async (created) => {
      if (pending.length) {
        setUploading(true)
        const failed = await uploadPending(created.id, pending)
        setUploading(false)
        if (failed.length) {
          toast.error(
            `Invoice ${created.invoice_no} was added, but ${failed.join(", ")} could not be attached. Edit the invoice to attach ${failed.length === 1 ? "it" : "them"} again.`,
          )
          close()
          return
        }
      }
      toast.success(`Invoice ${created.invoice_no} added to the register`)
      close()
    },
    onError: handleError,
  })
  const update = useUpdateInvoiceEntry(entry?.id ?? "", {
    onSuccess: (updated) => {
      toast.success(`Invoice ${updated.invoice_no} updated`)
      close()
    },
    onError: handleError,
  })
  const isPending = create.isPending || update.isPending || uploading

  const setField = (field: keyof InvoiceEntryFormValues, value: string) => {
    setValues((prev) => ({ ...prev, [field]: value }))
    setErrors((prev) => ({ ...prev, [field]: undefined }))
  }

  const branchOptions: SelectOption[] = branches
    .filter((branch) => branch.is_active)
    .map((branch) => ({ value: branch.id, label: branch.name }))

  const submitEdit = (current: InvoiceEntry) => {
    const patch = buildInvoiceEntryPatch(current, values)
    if (isEmptyPatch(patch)) {
      // Documents on an existing invoice save as they are attached.
      toast.info("No changes to save")
      close()
      return
    }
    update.mutate(patch)
  }

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault()
    setSubmitError(null)
    const found = validateInvoiceEntryForm(values, { requireBranch })
    setErrors(found)
    if (hasErrors(found)) return

    if (entry) {
      submitEdit(entry)
      return
    }
    const branchId = requireBranch ? values.branch_id : lockedBranchId
    create.mutate(buildInvoiceEntryCreate(values, branchId))
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (!isPending) onOpenChange(next)
      }}
    >
      <DialogContent showClose={!isPending} className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>{isEdit ? "Edit invoice" : "New invoice entry"}</DialogTitle>
          <DialogDescription>
            {isEdit
              ? "Only the fields you change are saved."
              : "Adds a line to the invoice register, with any Validus factoring and supporting documents."}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="grid gap-4" noValidate>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field
              label="Invoice date"
              htmlFor={`${ID_PREFIX}-date`}
              error={errors.invoice_date}
              required
            >
              <Input
                id={`${ID_PREFIX}-date`}
                type="date"
                value={values.invoice_date}
                disabled={isPending}
                aria-invalid={Boolean(errors.invoice_date)}
                onChange={(event) => setField("invoice_date", event.target.value)}
              />
            </Field>
            {requireBranch && (
              <Field label="Branch" htmlFor={`${ID_PREFIX}-branch`} error={errors.branch_id} required>
                <Select
                  id={`${ID_PREFIX}-branch`}
                  aria-label="Branch"
                  placeholder="Select a branch"
                  items={branchOptions}
                  value={values.branch_id || null}
                  disabled={isPending}
                  aria-invalid={Boolean(errors.branch_id)}
                  onValueChange={(next) => setField("branch_id", next)}
                />
              </Field>
            )}
          </div>

          <RegisterFields
            idPrefix={ID_PREFIX}
            values={values}
            errors={errors}
            disabled={isPending}
            onChange={setField}
            currency={currency}
          />

          <fieldset className="grid gap-3">
            <legend className="mb-1 text-xs font-semibold tracking-wide text-sea uppercase">
              Validus factoring
            </legend>
            <p className="text-xs text-muted-foreground">
              Optional. Fill in when this invoice is factored through Validus.
            </p>
            <div className="grid gap-4 sm:grid-cols-2">
              {VALIDUS_INPUTS.map(({ field, label, date }) => (
                <Field
                  key={field}
                  label={label}
                  htmlFor={`${ID_PREFIX}-${field}`}
                  error={errors[field]}
                  hint={date ? undefined : currency ?? undefined}
                >
                  <Input
                    id={`${ID_PREFIX}-${field}`}
                    type={date ? "date" : "text"}
                    inputMode={date ? undefined : "decimal"}
                    placeholder={date ? undefined : "0.00"}
                    value={values[field]}
                    disabled={isPending}
                    aria-invalid={Boolean(errors[field])}
                    onChange={(event) => setField(field, event.target.value)}
                  />
                </Field>
              ))}
            </div>
          </fieldset>

          <fieldset className="grid gap-3">
            <legend className="mb-1 text-xs font-semibold tracking-wide text-sea uppercase">
              Documents
            </legend>
            <AttachmentsEditor
              owner="invoice-entries"
              ownerId={entry?.id}
              pending={pending}
              onPendingChange={setPending}
              disabled={isPending}
              idPrefix={`${ID_PREFIX}-docs`}
            />
          </fieldset>

          <Field label="Remarks" htmlFor={`${ID_PREFIX}-remarks`} error={errors.remarks}>
            <Textarea
              id={`${ID_PREFIX}-remarks`}
              placeholder="Optional note, e.g. dry-dock job reference"
              maxLength={MAX_REMARKS_LENGTH}
              value={values.remarks}
              disabled={isPending}
              onChange={(event) => setField("remarks", event.target.value)}
            />
          </Field>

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
            <Button type="button" variant="outline" onClick={close} disabled={isPending}>
              Cancel
            </Button>
            <Button type="submit" disabled={isPending}>
              {isPending && <Spinner />}
              {isEdit ? "Save changes" : "Add to register"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
