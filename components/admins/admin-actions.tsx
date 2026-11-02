"use client"

import { KeyRoundIcon, UserCheckIcon, UserXIcon } from "lucide-react"
import { toast } from "sonner"

import { Button } from "@/components/ui/button"
import { useUpdateAdmin } from "@/src/hooks/use-admins"
import { getApiErrorMessage } from "@/src/lib/api/errors"
import type { Admin } from "@/src/types/domain"

interface AdminActionsProps {
  admin: Admin
  onResetPassword: (admin: Admin) => void
}

/** Reset password and activate / deactivate, as buttons on the admin card. */
export function AdminActions({ admin, onResetPassword }: Readonly<AdminActionsProps>) {
  const updateAdmin = useUpdateAdmin(admin.id)

  const toggleActive = async () => {
    try {
      await updateAdmin.mutateAsync({ is_active: !admin.is_active })
      toast.success(admin.is_active ? "Admin deactivated" : "Admin activated")
    } catch (error) {
      toast.error(getApiErrorMessage(error))
    }
  }

  return (
    <div className="flex flex-wrap gap-2">
      <Button variant="outline" onClick={() => onResetPassword(admin)}>
        <KeyRoundIcon />
        Reset password
      </Button>
      <Button
        variant={admin.is_active ? "destructive" : "outline"}
        disabled={updateAdmin.isPending}
        onClick={toggleActive}
      >
        {admin.is_active ? <UserXIcon /> : <UserCheckIcon />}
        {admin.is_active ? "Deactivate" : "Activate"}
      </Button>
    </div>
  )
}
