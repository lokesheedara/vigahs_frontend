// Pure assembly of the command palette's groups for a role and branch scope.

import { Building2, LogOut } from "lucide-react"

import type { CommandGroup, CommandItem } from "@/components/command/command-filter"
import type { CreateKind } from "@/src/stores/create-intent-store"
import type { UserRole } from "@/src/types/auth"
import type { Branch } from "@/src/types/domain"
import { createActionsFor } from "../create-actions"
import { MODULE_GROUPS, navItemsForRole } from "../nav-config"

export type PaletteRun =
  | { type: "navigate"; href: string; create?: CreateKind }
  | { type: "view-as"; branchId: string }
  | { type: "exit-view-as" }

export interface PaletteCommand extends CommandItem {
  run: PaletteRun
}

interface PaletteContext {
  role: UserRole | undefined
  isViewingAs: boolean
  /** The branch currently viewed (root) — listed as current, not as a target. */
  viewingBranchId?: string
  /** Root only: branches to switch to. */
  branches?: Branch[]
}

const GROUP_LABEL = new Map<string, string>(MODULE_GROUPS.map((group) => [group.id, group.label]))

function navigationGroup(role: UserRole | undefined): CommandGroup<PaletteCommand> {
  return {
    id: "navigate",
    heading: "Go to",
    items: navItemsForRole(role).map((item) => ({
      id: `nav:${item.href}`,
      label: item.label,
      hint: item.description ?? "Overview of today",
      icon: item.icon,
      keywords: [GROUP_LABEL.get(item.group ?? "") ?? "home", "go", "open"],
      run: { type: "navigate", href: item.href },
    })),
  }
}

function createGroup(role: UserRole | undefined, isViewingAs: boolean): CommandGroup<PaletteCommand> {
  return {
    id: "create",
    heading: "Quick actions",
    items: createActionsFor(role, isViewingAs).map((action) => ({
      id: `create:${action.kind}`,
      label: action.label,
      hint: action.hint,
      icon: action.icon,
      keywords: ["new", "create", "add", ...action.keywords],
      run: { type: "navigate", href: action.href, create: action.kind },
    })),
  }
}

function branchGroup({ isViewingAs, viewingBranchId, branches = [] }: PaletteContext): CommandGroup<PaletteCommand> {
  const items: PaletteCommand[] = []
  if (isViewingAs) {
    items.push({
      id: "scope:company",
      label: "Exit to company view",
      hint: "See every branch again",
      icon: LogOut,
      keywords: ["all branches", "company", "root", "stop", "impersonate"],
      run: { type: "exit-view-as" },
    })
  }
  for (const branch of branches) {
    if (branch.id === viewingBranchId) continue
    items.push({
      id: `scope:${branch.id}`,
      label: `View as ${branch.name}`,
      hint: branch.is_active ? branch.address : `Inactive · ${branch.address}`,
      icon: Building2,
      keywords: ["branch", "switch", "impersonate", branch.name],
      run: { type: "view-as", branchId: branch.id },
    })
  }
  return { id: "branches", heading: "Switch branch", items }
}

/** Palette groups: navigation, quick actions and (root) branch switching. */
export function buildPaletteGroups(context: PaletteContext): CommandGroup<PaletteCommand>[] {
  const groups = [navigationGroup(context.role), createGroup(context.role, context.isViewingAs)]
  if (context.role === "ROOT_ADMIN") groups.push(branchGroup(context))
  return groups.filter((group) => group.items.length > 0)
}
