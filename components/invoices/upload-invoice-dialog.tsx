"use client"

import * as React from "react"
import { AlertCircle, FileUp, Loader2, Paperclip, X } from "lucide-react"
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
import { Label } from "@/components/ui/label"
import { Select, type SelectOption } from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { useUploadInvoice } from "@/src/hooks/use-upload-invoice"
import { getApiErrorMessage } from "@/src/lib/api/errors"
import {
  INVOICE_FILE_ACCEPT,
  formatFileSize,
  todayIsoDate,
  validateInvoiceFile,
} from "@/src/lib/invoices/format"
import type { Branch } from "@/src/types/branch"

interface UploadInvoiceDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  /** ROOT_ADMIN must pick a branch; branch admins upload to their own. */
  showBranchSelector: boolean
  branches: Branch[]
  branchesLoading?: boolean
}

interface FormState {
  file: File | null
  invoiceDate: string
  description: string
  branchId: string
}

const emptyForm = (): FormState => ({
  file: null,
  invoiceDate: todayIsoDate(),
  description: "",
  branchId: "",
})

export function UploadInvoiceDialog({
  open,
  onOpenChange,
  showBranchSelector,
  branches,
  branchesLoading,
}: UploadInvoiceDialogProps) {
  const [form, setForm] = React.useState<FormState>(emptyForm)
  const [fileError, setFileError] = React.useState<string | null>(null)
  const [branchError, setBranchError] = React.useState<string | null>(null)
  const [submitError, setSubmitError] = React.useState<string | null>(null)
  const fileInputRef = React.useRef<HTMLInputElement>(null)

  // Clear every field back to defaults. Called from close/success handlers
  // (never in render or an effect) so the next open starts fresh.
  const resetForm = () => {
    setForm(emptyForm())
    setFileError(null)
    setBranchError(null)
    setSubmitError(null)
    if (fileInputRef.current) fileInputRef.current.value = ""
  }

  const requestClose = () => {
    resetForm()
    onOpenChange(false)
  }

  const upload = useUploadInvoice({
    onSuccess: (invoice) => {
      toast.success(`"${invoice.filename}" uploaded`)
      requestClose()
    },
    onError: (error) => {
      setSubmitError(getApiErrorMessage(error, "Upload failed. Please try again."))
    },
  })

  const branchOptions: SelectOption[] = branches.map((branch) => ({
    value: branch.id,
    label: branch.name,
  }))

  const handleFilePicked = (file: File | null) => {
    setSubmitError(null)
    if (!file) {
      setForm((prev) => ({ ...prev, file: null }))
      setFileError(null)
      return
    }
    const validationError = validateInvoiceFile(file)
    setFileError(validationError)
    setForm((prev) => ({ ...prev, file }))
  }

  const clearFile = () => {
    handleFilePicked(null)
    if (fileInputRef.current) fileInputRef.current.value = ""
  }

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault()
    setSubmitError(null)

    // Validate file.
    if (!form.file) {
      setFileError("Please choose a file to upload.")
      return
    }
    const validationError = validateInvoiceFile(form.file)
    if (validationError) {
      setFileError(validationError)
      return
    }

    // Root admins must select a target branch.
    if (showBranchSelector && !form.branchId) {
      setBranchError("Please select a branch.")
      return
    }

    upload.mutate({
      file: form.file,
      invoice_date: form.invoiceDate || undefined,
      description: form.description.trim() || undefined,
      branch_id: showBranchSelector ? form.branchId : undefined,
    })
  }

  const isSubmitting = upload.isPending

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (isSubmitting) return
        if (next) onOpenChange(true)
        else requestClose()
      }}
    >
      <DialogContent showCloseButton={!isSubmitting}>
        <DialogHeader>
          <DialogTitle>Upload invoice</DialogTitle>
          <DialogDescription>
            PDF or Excel files (.pdf, .xls, .xlsx), up to 10 MB.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="grid gap-4" noValidate>
          {/* File picker */}
          <div className="grid gap-1.5">
            <Label htmlFor="invoice-file">
              File <span className="text-destructive">*</span>
            </Label>
            <input
              ref={fileInputRef}
              id="invoice-file"
              type="file"
              accept={INVOICE_FILE_ACCEPT}
              className="sr-only"
              onChange={(event) =>
                handleFilePicked(event.target.files?.[0] ?? null)
              }
            />
            {form.file ? (
              <div className="flex items-center justify-between gap-2 rounded-lg border border-input px-3 py-2">
                <span className="flex min-w-0 items-center gap-2">
                  <Paperclip className="size-4 shrink-0 text-muted-foreground" />
                  <span className="min-w-0 truncate text-sm">
                    {form.file.name}
                  </span>
                  <span className="shrink-0 text-xs text-muted-foreground">
                    {formatFileSize(form.file.size)}
                  </span>
                </span>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-xs"
                  aria-label="Remove file"
                  onClick={clearFile}
                  disabled={isSubmitting}
                >
                  <X />
                </Button>
              </div>
            ) : (
              <Button
                type="button"
                variant="outline"
                className="w-full justify-start"
                onClick={() => fileInputRef.current?.click()}
                aria-describedby={fileError ? "invoice-file-error" : undefined}
              >
                <FileUp />
                Choose file…
              </Button>
            )}
            {fileError && (
              <p
                id="invoice-file-error"
                className="text-xs text-destructive"
                role="alert"
              >
                {fileError}
              </p>
            )}
          </div>

          {/* Branch selector (root only) */}
          {showBranchSelector && (
            <div className="grid gap-1.5">
              <Label htmlFor="invoice-branch">
                Branch <span className="text-destructive">*</span>
              </Label>
              <Select
                id="invoice-branch"
                aria-label="Target branch"
                aria-invalid={Boolean(branchError)}
                placeholder={
                  branchesLoading ? "Loading branches…" : "Select a branch"
                }
                disabled={branchesLoading || isSubmitting}
                options={branchOptions}
                value={form.branchId || null}
                onValueChange={(next) => {
                  setBranchError(null)
                  setForm((prev) => ({ ...prev, branchId: next }))
                }}
              />
              {branchError && (
                <p className="text-xs text-destructive" role="alert">
                  {branchError}
                </p>
              )}
            </div>
          )}

          {/* Invoice date */}
          <div className="grid gap-1.5">
            <Label htmlFor="invoice-date">Invoice date</Label>
            <Input
              id="invoice-date"
              type="date"
              value={form.invoiceDate}
              disabled={isSubmitting}
              onChange={(event) =>
                setForm((prev) => ({ ...prev, invoiceDate: event.target.value }))
              }
            />
            <p className="text-xs text-muted-foreground">
              Defaults to today. Used by the list&rsquo;s date filter.
            </p>
          </div>

          {/* Description */}
          <div className="grid gap-1.5">
            <Label htmlFor="invoice-description">Description</Label>
            <Textarea
              id="invoice-description"
              placeholder="Optional note about this invoice"
              value={form.description}
              disabled={isSubmitting}
              maxLength={500}
              onChange={(event) =>
                setForm((prev) => ({ ...prev, description: event.target.value }))
              }
            />
          </div>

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
              onClick={requestClose}
              disabled={isSubmitting}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={isSubmitting || Boolean(fileError)}>
              {isSubmitting && <Loader2 className="animate-spin" />}
              {isSubmitting ? "Uploading…" : "Upload"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
