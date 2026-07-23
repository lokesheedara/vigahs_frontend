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
import { useCreateAdmin } from "@/src/hooks/use-admins"
import { getApiErrorMessage } from "@/src/lib/api/errors"
import type { Branch } from "@/src/types/domain"

const schema = z.object({
  full_name: z.string().trim().min(1, "Full name is required").max(120),
  email: z.string().trim().email("Enter a valid email"),
  password: z.string().min(8, "Password must be at least 8 characters").max(200),
  branch_id: z.string().min(1, "Select a branch"),
})

type FormValues = z.infer<typeof schema>

interface AdminFormDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  branches: Branch[]
  /** Preselect a branch (e.g. when adding an admin from a branch page). */
  defaultBranchId?: string
}

export function AdminFormDialog({
  open,
  onOpenChange,
  branches,
  defaultBranchId,
}: AdminFormDialogProps) {
  const createAdmin = useCreateAdmin()

  const {
    register,
    handleSubmit,
    reset,
    control,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { full_name: "", email: "", password: "", branch_id: defaultBranchId ?? "" },
  })

  React.useEffect(() => {
    if (open) {
      reset({ full_name: "", email: "", password: "", branch_id: defaultBranchId ?? "" })
    }
  }, [open, defaultBranchId, reset])

  const branchOptions = React.useMemo(
    () =>
      branches
        .filter((b) => b.is_active)
        .map((b) => ({ label: b.name, value: b.id })),
    [branches],
  )

  const onSubmit = handleSubmit(async (values) => {
    try {
      await createAdmin.mutateAsync(values)
      toast.success("Admin created")
      onOpenChange(false)
    } catch (error) {
      toast.error(getApiErrorMessage(error))
    }
  })

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>New branch admin</DialogTitle>
          <DialogDescription>
            Create a branch administrator. They will be able to manage employees
            and leave for their assigned branch only.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={onSubmit} className="space-y-4" noValidate>
          <Field label="Full name" htmlFor="admin-name" error={errors.full_name?.message} required>
            <Input
              id="admin-name"
              placeholder="e.g. Priya Menon"
              disabled={createAdmin.isPending}
              aria-invalid={Boolean(errors.full_name)}
              {...register("full_name")}
            />
          </Field>

          <Field label="Email" htmlFor="admin-email" error={errors.email?.message} required>
            <Input
              id="admin-email"
              type="email"
              placeholder="admin@company.com"
              autoComplete="off"
              disabled={createAdmin.isPending}
              aria-invalid={Boolean(errors.email)}
              {...register("email")}
            />
          </Field>

          <Field
            label="Temporary password"
            htmlFor="admin-password"
            error={errors.password?.message}
            hint="At least 8 characters. The admin can change it after signing in."
            required
          >
            <Input
              id="admin-password"
              type="text"
              autoComplete="new-password"
              placeholder="Set an initial password"
              disabled={createAdmin.isPending}
              aria-invalid={Boolean(errors.password)}
              {...register("password")}
            />
          </Field>

          <Field label="Branch" htmlFor="admin-branch" error={errors.branch_id?.message} required>
            <Controller
              control={control}
              name="branch_id"
              render={({ field }) => (
                <Select
                  id="admin-branch"
                  items={branchOptions}
                  value={field.value || null}
                  onValueChange={field.onChange}
                  placeholder={branchOptions.length ? "Select a branch" : "No active branches"}
                  disabled={createAdmin.isPending || branchOptions.length === 0}
                  aria-invalid={Boolean(errors.branch_id)}
                />
              )}
            />
          </Field>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={createAdmin.isPending}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={createAdmin.isPending || branchOptions.length === 0}>
              {createAdmin.isPending && <Spinner />}
              Create admin
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
