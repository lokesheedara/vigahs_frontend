"use client"

import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { DetailRow } from "@/components/shared/glass-panel"
import { ActiveBadge } from "@/components/shared/status-badge"
import { DetailDivider } from "@/components/module-kit/detail-fallback"
import { AdminActions } from "@/components/admins/admin-actions"
import { formatDate, formatRelative, initials } from "@/src/lib/format"
import type { Admin } from "@/src/types/domain"

interface AdminDetailCardProps {
  admin: Admin
  branchName: (id: string | null) => string
  onResetPassword: (admin: Admin) => void
}

/** The right half of the admins split view: who the admin is, and what to do. */
export function AdminDetailCard({ admin, branchName, onResetPassword }: Readonly<AdminDetailCardProps>) {
  return (
    <section
      aria-label={`${admin.full_name} details`}
      className="flex flex-col gap-5 rounded-lg bg-hull-raised p-5"
    >
      <div className="flex items-center gap-4">
        <Avatar className="size-14">
          <AvatarFallback className="bg-card text-lg text-sea">{initials(admin.full_name)}</AvatarFallback>
        </Avatar>
        <div className="min-w-0 flex-1">
          <h2 className="truncate text-lg font-medium">{admin.full_name}</h2>
          <p className="truncate text-sm text-muted-foreground">{admin.email}</p>
        </div>
        <ActiveBadge active={admin.is_active} />
      </div>
      <dl className="space-y-2.5 rounded-lg bg-card p-4 text-sm">
        <DetailRow label="Branch">{branchName(admin.branch_id)}</DetailRow>
        <DetailRow label="Last sign-in">
          {admin.last_login_at ? formatRelative(admin.last_login_at) : "Never"}
        </DetailRow>
        <DetailDivider />
        <DetailRow label="Added">{formatDate(admin.created_at)}</DetailRow>
      </dl>
      <AdminActions admin={admin} onResetPassword={onResetPassword} />
    </section>
  )
}
