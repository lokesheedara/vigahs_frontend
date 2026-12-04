"use client"

import { useRouter } from "next/navigation"
import { PlusIcon } from "lucide-react"

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { useAuth } from "@/src/hooks/use-auth"
import { useBranchScope } from "@/src/hooks/use-branch-scope"
import { useCreateIntentStore } from "@/src/stores/create-intent-store"
import { createActionsFor, type CreateAction } from "../create-actions"
import { ROUND_BUTTON } from "./round-button"

const TRIGGER_LABEL = "Quick create"

/**
 * Round "+" in the top bar: start any common record from anywhere. Picks the
 * module page and asks its manager to open the create dialog.
 */
export function QuickCreateMenu() {
  const router = useRouter()
  const { user } = useAuth()
  const { isViewingAs } = useBranchScope()
  const request = useCreateIntentStore((s) => s.request)
  const actions = createActionsFor(user?.role, isViewingAs)

  const start = (action: CreateAction) => {
    request(action.kind)
    router.push(action.href)
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger aria-label={TRIGGER_LABEL} title={TRIGGER_LABEL} className={ROUND_BUTTON}>
        <PlusIcon aria-hidden />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="min-w-64">
        <DropdownMenuGroup>
          <DropdownMenuLabel>{TRIGGER_LABEL}</DropdownMenuLabel>
          {actions.map((action) => (
            <DropdownMenuItem key={action.kind} onClick={() => start(action)}>
              <span className="grid size-8 shrink-0 place-items-center rounded-full bg-overlay/[0.05]">
                <action.icon />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-foreground">{action.label}</span>
                <span className="block truncate text-xs text-muted-foreground">{action.hint}</span>
              </span>
            </DropdownMenuItem>
          ))}
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
