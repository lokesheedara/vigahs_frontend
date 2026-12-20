"use client"

import * as React from "react"
import { ChevronDownIcon, CoinsIcon, LogOutIcon } from "lucide-react"

import { BranchCurrencyDialog } from "@/components/branches/branch-currency-dialog"

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Spinner } from "@/components/ui/spinner"
import { useAuth } from "@/src/hooks/use-auth"
import { isRootAdmin, roleLabel } from "@/src/lib/auth/roles"
import { initials } from "@/src/lib/format"

const AVATAR_FALLBACK = "bg-sea/12 font-medium text-sea"

/**
 * Avatar block at the right of the top bar: avatar, name and role with a
 * chevron, opening the account menu (who you are, branch currency for a
 * branch admin, sign out).
 */
export function UserMenu() {
  const { user, logout, isLoggingOut } = useAuth()
  const [currencyOpen, setCurrencyOpen] = React.useState(false)

  if (!user) return null
  const role = roleLabel(user.role)
  const ownBranchId = !isRootAdmin(user) ? user.branch_id : null

  return (
    <>
    <DropdownMenu>
      <DropdownMenuTrigger
        className="group flex h-11 items-center gap-2.5 rounded-full pr-1 pl-1 outline-none transition-colors hover:bg-overlay/[0.04] focus-visible:ring-4 focus-visible:ring-ring/25 data-popup-open:bg-overlay/[0.04] motion-reduce:transition-none sm:pr-3"
        aria-label={`Account menu for ${user.full_name}`}
      >
        <Avatar className="size-9 shadow-raised">
          <AvatarFallback className={AVATAR_FALLBACK}>{initials(user.full_name)}</AvatarFallback>
        </Avatar>
        <span className="hidden min-w-0 text-left leading-tight sm:block">
          <span className="block max-w-36 truncate text-sm font-medium text-foreground">{user.full_name}</span>
          <span className="block max-w-36 truncate text-xs text-muted-foreground">{role}</span>
        </span>
        <ChevronDownIcon
          className="hidden size-4 text-muted-foreground transition-transform group-data-popup-open:rotate-180 motion-reduce:transition-none sm:block"
          aria-hidden
        />
      </DropdownMenuTrigger>
      <DropdownMenuContent className="min-w-64">
        <div className="flex items-center gap-3 px-2.5 py-2.5">
          <Avatar className="size-10">
            <AvatarFallback className={AVATAR_FALLBACK}>{initials(user.full_name)}</AvatarFallback>
          </Avatar>
          <div className="min-w-0">
            <p className="truncate text-sm font-medium text-foreground">{user.full_name}</p>
            <p className="truncate text-xs text-muted-foreground">{user.email}</p>
          </div>
        </div>
        <div className="px-2.5 pb-2">
          <span className="inline-flex rounded-full bg-sea/10 px-2.5 py-0.5 text-xs font-medium text-sea">{role}</span>
        </div>
        <DropdownMenuSeparator />
        {ownBranchId && (
          <DropdownMenuItem onClick={() => setCurrencyOpen(true)}>
            <CoinsIcon />
            Branch currency…
          </DropdownMenuItem>
        )}
        <DropdownMenuItem
          variant="destructive"
          disabled={isLoggingOut}
          onClick={() => {
            if (!isLoggingOut) void logout()
          }}
          closeOnClick={false}
        >
          {isLoggingOut ? <Spinner className="text-alarm" /> : <LogOutIcon />}
          {isLoggingOut ? "Signing out…" : "Sign out"}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
    {ownBranchId && (
      <BranchCurrencyDialog branchId={ownBranchId} open={currencyOpen} onOpenChange={setCurrencyOpen} />
    )}
    </>
  )
}
