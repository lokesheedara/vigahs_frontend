"use client"

import * as React from "react"
import { useForm } from "react-hook-form"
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
import { Spinner } from "@/components/ui/spinner"
import { Field } from "@/components/shared/field"
import { useResetAdminPassword } from "@/src/hooks/use-admins"
import { getApiErrorMessage } from "@/src/lib/api/errors"
import type { Admin } from "@/src/types/domain"

const schema = z.object({
  new_password: z.string().min(8, "Password must be at least 8 characters").max(200),
})

type FormValues = z.infer<typeof schema>

interface ResetPasswordDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  admin: Admin | null
}

export function ResetPasswordDialog({ open, onOpenChange, admin }: ResetPasswordDialogProps) {
  const resetPassword = useResetAdminPassword(admin?.id ?? "")

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { new_password: "" },
  })

  React.useEffect(() => {
    if (open) reset({ new_password: "" })
  }, [open, reset])

  const onSubmit = handleSubmit(async (values) => {
    try {
      await resetPassword.mutateAsync(values)
      toast.success("Password reset")
      onOpenChange(false)
    } catch (error) {
      toast.error(getApiErrorMessage(error))
    }
  })

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Reset password</DialogTitle>
          <DialogDescription>
            Set a new password for {admin?.full_name ?? "this admin"}. They will
            use it the next time they sign in.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={onSubmit} className="space-y-4" noValidate>
          <Field
            label="New password"
            htmlFor="reset-password"
            error={errors.new_password?.message}
            required
          >
            <Input
              id="reset-password"
              type="text"
              autoComplete="new-password"
              placeholder="At least 8 characters"
              disabled={resetPassword.isPending}
              aria-invalid={Boolean(errors.new_password)}
              {...register("new_password")}
            />
          </Field>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={resetPassword.isPending}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={resetPassword.isPending}>
              {resetPassword.isPending && <Spinner />}
              Reset password
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
