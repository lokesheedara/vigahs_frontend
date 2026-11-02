"use client"

import { useCallback } from "react"
import { usePathname, useRouter } from "next/navigation"
import { toast } from "sonner"

import { useBranchScope } from "@/src/hooks/use-branch-scope"
import type { Branch } from "@/src/types/domain"

const DASHBOARD_HREF = "/dashboard"

/** Where to land after switching scope. */
export type ScopeLanding = "dashboard" | "stay"

/**
 * The module root of a path ("/vehicles/123" → "/vehicles"), so switching
 * branch never leaves you on another branch's record.
 */
export function moduleRoot(pathname: string): string {
  const [first] = pathname.split("/").filter(Boolean)
  return first ? `/${first}` : DASHBOARD_HREF
}

/**
 * Root admin "view as branch" actions with the navigation and feedback around
 * them. Entry points on branch pages land on the branch dashboard; the
 * switcher and palette stay on the current module.
 */
export function useViewAsBranch() {
  const router = useRouter()
  const pathname = usePathname()
  const { viewAs, exitViewAs, isRoot } = useBranchScope()

  const land = useCallback(
    (landing: ScopeLanding) => {
      const target = landing === "dashboard" ? DASHBOARD_HREF : moduleRoot(pathname)
      if (target !== pathname) router.push(target)
    },
    [pathname, router]
  )

  const enter = useCallback(
    (branch: Pick<Branch, "id" | "name">, landing: ScopeLanding = "dashboard") => {
      viewAs(branch.id)
      toast.success(`Viewing as ${branch.name}`, {
        description: "Lists, figures and new records are scoped to this branch.",
      })
      land(landing)
    },
    [viewAs, land]
  )

  const exit = useCallback(
    (landing: ScopeLanding = "stay") => {
      exitViewAs()
      toast("Back to the company view")
      land(landing)
    },
    [exitViewAs, land]
  )

  return { canViewAs: isRoot, enter, exit }
}
