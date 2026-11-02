import {
  Boxes,
  Building2,
  FileUp,
  ShieldCheck,
  Truck,
  UserPlus,
  Wallet,
  type LucideIcon,
} from "lucide-react"

import type { CreateKind } from "@/src/stores/create-intent-store"
import type { UserRole } from "@/src/types/auth"

export interface CreateAction {
  kind: CreateKind
  label: string
  hint: string
  /** The module page whose manager opens the create dialog. */
  href: string
  icon: LucideIcon
  keywords: readonly string[]
  /** Company-level records only the root admin can create. */
  rootOnly?: boolean
}

/** Everything the console can start creating from the sidebar or ⌘K. */
export const CREATE_ACTIONS: readonly CreateAction[] = [
  { kind: "invoice", label: "Upload invoice", hint: "PDF or Excel bill", href: "/invoices", icon: FileUp, keywords: ["bill", "receipt", "finance"] },
  { kind: "petty-cash", label: "Log petty cash", hint: "Record a top-up or spend", href: "/petty-cash", icon: Wallet, keywords: ["expense", "cash", "float", "spend"] },
  { kind: "employee", label: "Add employee", hint: "New member of staff", href: "/employees", icon: UserPlus, keywords: ["staff", "hire", "people"] },
  { kind: "vehicle", label: "Register vehicle", hint: "Truck, van or bike", href: "/vehicles", icon: Truck, keywords: ["fleet", "lorry", "add"] },
  { kind: "inventory", label: "Add stock item", hint: "Gear and consumables", href: "/inventories", icon: Boxes, keywords: ["inventory", "stock", "item"] },
  { kind: "branch", label: "Add branch", hint: "Open a new location", href: "/branches", icon: Building2, keywords: ["location", "yard", "site"], rootOnly: true },
  { kind: "admin", label: "Add admin", hint: "Delegate a branch", href: "/admins", icon: ShieldCheck, keywords: ["administrator", "account", "user"], rootOnly: true },
]

/**
 * Create actions for a role and scope. Company-level records (branches, admins)
 * belong to the company view, so they are hidden while viewing as a branch.
 */
export function createActionsFor(role: UserRole | undefined, isViewingAs: boolean): CreateAction[] {
  const companyView = role === "ROOT_ADMIN" && !isViewingAs
  return CREATE_ACTIONS.filter((action) => !action.rootOnly || companyView)
}
