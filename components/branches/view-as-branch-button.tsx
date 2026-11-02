"use client"

import { EyeIcon } from "lucide-react"

import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { useBranchScope } from "@/src/hooks/use-branch-scope"
import type { Branch } from "@/src/types/domain"
import { useViewAsBranch } from "./use-view-as-branch"

interface ViewAsBranchButtonProps {
  branch: Pick<Branch, "id" | "name">
  size?: "sm" | "default"
  className?: string
}

/**
 * "View as branch" for the root admin: scopes the console to `branch` and
 * opens its dashboard. Renders nothing for a branch admin, and a quiet
 * "Viewing" state when that branch is already the one in view.
 */
export function ViewAsBranchButton({ branch, size = "default", className }: ViewAsBranchButtonProps) {
  const { branchId, isViewingAs } = useBranchScope()
  const { canViewAs, enter } = useViewAsBranch()
  if (!canViewAs) return null

  const current = isViewingAs && branchId === branch.id
  return (
    <Button
      variant="outline"
      size={size}
      disabled={current}
      onClick={() => enter(branch)}
      aria-label={current ? `Viewing as ${branch.name}` : `View as ${branch.name}`}
      className={cn(
        "border-transparent bg-sea/10 text-sea hover:bg-sea/15 hover:text-sea",
        className
      )}
    >
      <EyeIcon />
      {current ? "Viewing" : "View as branch"}
    </Button>
  )
}
