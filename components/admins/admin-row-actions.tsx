"use client"

import { KeyRoundIcon, MoreHorizontalIcon, UserCheckIcon, UserXIcon } from "lucide-react"
import { toast } from "sonner"

import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { useUpdateAdmin } from "@/src/hooks/use-admins"
import { getApiErrorMessage } from "@/src/lib/api/errors"
import type { Admin } from "@/src/types/domain"

interface AdminRowActionsProps {
  admin: Admin
  onResetPassword: (admin: Admin) => void
}

export function AdminRowActions({ admin, onResetPassword }: AdminRowActionsProps) {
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
    <DropdownMenu>
      <DropdownMenuTrigger
        render={<Button variant="ghost" size="icon-sm" aria-label="Admin actions" />}
      >
        <MoreHorizontalIcon />
      </DropdownMenuTrigger>
      <DropdownMenuContent>
        <DropdownMenuItem onClick={() => onResetPassword(admin)}>
          <KeyRoundIcon />
          Reset password
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem
          variant={admin.is_active ? "destructive" : "default"}
          disabled={updateAdmin.isPending}
          onClick={toggleActive}
          closeOnClick={false}
        >
          {admin.is_active ? <UserXIcon /> : <UserCheckIcon />}
          {admin.is_active ? "Deactivate" : "Activate"}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
