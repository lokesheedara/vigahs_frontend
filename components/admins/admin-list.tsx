"use client"

import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { ActiveBadge } from "@/components/shared/status-badge"
import { tileClassName } from "@/components/shared/tile"
import { initials } from "@/src/lib/format"
import type { Admin } from "@/src/types/domain"

interface AdminListProps {
  admins: readonly Admin[]
  selectedId: string | undefined
  onSelect: (admin: Admin) => void
  branchName: (id: string | null) => string
}

/**
 * The left half of the admins split view: one grey tile per admin; the chosen
 * one gets the accent outline and fills the detail card.
 */
export function AdminList({ admins, selectedId, onSelect, branchName }: Readonly<AdminListProps>) {
  return (
    <ul aria-label="Admins" className="flex flex-col gap-2">
      {admins.map((admin) => {
        const selected = admin.id === selectedId
        return (
          <li key={admin.id}>
            <button
              type="button"
              aria-current={selected || undefined}
              onClick={() => onSelect(admin)}
              className={tileClassName({
                selected,
                interactive: true,
                className: "flex w-full items-center gap-3 py-3 text-left",
              })}
            >
              <Avatar className="size-9">
                <AvatarFallback className="bg-card text-sea">{initials(admin.full_name)}</AvatarFallback>
              </Avatar>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm font-medium">{admin.full_name}</span>
                <span className="block truncate text-xs text-muted-foreground">
                  {branchName(admin.branch_id)}
                </span>
              </span>
              <ActiveBadge active={admin.is_active} />
            </button>
          </li>
        )
      })}
    </ul>
  )
}
