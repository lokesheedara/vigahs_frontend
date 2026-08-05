"use client"

import * as React from "react"
import { useForm } from "react-hook-form"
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
import { Spinner } from "@/components/ui/spinner"
import { Textarea } from "@/components/ui/textarea"
import { Field } from "@/components/shared/field"
import { useCreateInventoryType } from "@/src/hooks/use-inventory-types"
import { getApiErrorMessage, isConflictError } from "@/src/lib/api/errors"
import {
  MAX_TYPE_DESCRIPTION_LENGTH,
  MAX_TYPE_NAME_LENGTH,
  normalizeInventoryTypeName,
} from "@/src/lib/inventories/format"

const schema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "Name is required")
    .max(MAX_TYPE_NAME_LENGTH, `Use at most ${MAX_TYPE_NAME_LENGTH} characters`),
  description: z
    .string()
    .trim()
    .max(MAX_TYPE_DESCRIPTION_LENGTH, `Use at most ${MAX_TYPE_DESCRIPTION_LENGTH} characters`),
})

type FormValues = z.infer<typeof schema>

interface InventoryTypeFormDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
}

/**
 * Create an org-wide inventory type. ROOT_ADMIN only — callers are responsible
 * for not rendering it for a branch ADMIN.
 *
 * The server lowercases the name and collapses its whitespace, so `" ToOlS "` is
 * stored as `"tools"`; the success toast echoes what the server actually stored.
 */
export function InventoryTypeFormDialog({
  open,
  onOpenChange,
}: InventoryTypeFormDialogProps) {
  const [submitError, setSubmitError] = React.useState<string | null>(null)

  const {
    register,
    handleSubmit,
    reset,
    setError,
    setFocus,
    watch,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { name: "", description: "" },
  })

  React.useEffect(() => {
    if (!open) return
    setSubmitError(null)
    reset({ name: "", description: "" })
  }, [open, reset])

  const createInventoryType = useCreateInventoryType({
    onSuccess: (created) => {
      toast.success(`Inventory type "${created.name}" created`)
      onOpenChange(false)
    },
    onError: (error) => {
      const message = getApiErrorMessage(error, "Could not create the inventory type.")
      // 409 — the name is already taken. Show it on the offending field.
      if (isConflictError(error)) {
        setError("name", { type: "server", message })
        setFocus("name")
        return
      }
      setSubmitError(message)
    },
  })

  const isPending = createInventoryType.isPending
  const nameValue = watch("name")
  const normalizedName = normalizeInventoryTypeName(nameValue ?? "")

  const onSubmit = handleSubmit((values) => {
    setSubmitError(null)
    createInventoryType.mutate({
      name: values.name,
      description: values.description || undefined,
    })
  })

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (isPending) return
        onOpenChange(next)
      }}
    >
      <DialogContent showClose={!isPending}>
        <DialogHeader>
          <DialogTitle>New inventory type</DialogTitle>
          <DialogDescription>
            Inventory types are shared by every branch. They can be created but not
            edited or removed, so pick the name carefully.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={onSubmit} className="space-y-4" noValidate>
          <Field
            label="Name"
            htmlFor="inventory-type-name"
            error={errors.name?.message}
            required
            hint={
              normalizedName && normalizedName !== nameValue.trim()
                ? `Will be stored as "${normalizedName}".`
                : "Stored lower-cased, e.g. “tools”."
            }
          >
            <Input
              id="inventory-type-name"
              placeholder="e.g. tools"
              maxLength={MAX_TYPE_NAME_LENGTH}
              disabled={isPending}
              aria-invalid={Boolean(errors.name)}
              {...register("name")}
            />
          </Field>

          <Field
            label="Description"
            htmlFor="inventory-type-description"
            error={errors.description?.message}
          >
            <Textarea
              id="inventory-type-description"
              placeholder="Optional, e.g. Hand and power tools"
              maxLength={MAX_TYPE_DESCRIPTION_LENGTH}
              disabled={isPending}
              aria-invalid={Boolean(errors.description)}
              {...register("description")}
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
              Create type
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
