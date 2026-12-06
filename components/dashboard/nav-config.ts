import {
  Boxes,
  Building2,
  FileText,
  LayoutDashboard,
  ShieldCheck,
  Tags,
  Truck,
  Users,
  Wallet,
  type LucideIcon,
} from "lucide-react"

import type { UserRole } from "@/src/types/auth"

/** Sidebar sections, in the order they appear. */
export const MODULE_GROUPS = [
  { id: "operations", label: "Operations" },
  { id: "finance", label: "Finance" },
  { id: "people", label: "People" },
  { id: "setup", label: "Setup" },
] as const

export type ModuleGroupId = (typeof MODULE_GROUPS)[number]["id"]

/** Keys into `useModuleCounts()` for the live count beside a nav item. */
export type ModuleCountKey =
  | "branches"
  | "admins"
  | "employees"
  | "vehicles"
  | "inventory"
  | "invoices"

/** Keys into `useWatchScans().signals` for an attention badge beside a nav item. */
export type AttentionKey = "fleet" | "stock"

export interface NavItem {
  label: string
  href: string
  icon: LucideIcon
  /** One line on what the module is for (command palette hint). */
  description?: string
  /** Sidebar section. Items without a group (the dashboard) sit above them. */
  group?: ModuleGroupId
  /** Live record count shown beside the item. */
  countKey?: ModuleCountKey
  /** Attention badge (inspections due, low stock) shown beside the item. */
  attentionKey?: AttentionKey
  /** Roles allowed to see this item. Omit = all authenticated roles. */
  roles?: UserRole[]
  /** Match nested routes (e.g. /employees/[id]) for active styling. */
  matchNested?: boolean
}

export const NAV_ITEMS: NavItem[] = [
  { label: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
  {
    label: "Vehicles",
    href: "/vehicles",
    icon: Truck,
    description: "Fleet register, EMIs and inspections",
    group: "operations",
    countKey: "vehicles",
    attentionKey: "fleet",
    matchNested: true,
  },
  {
    label: "Inventory",
    href: "/inventories",
    icon: Boxes,
    description: "Stock items, quantities and costs",
    group: "operations",
    countKey: "inventory",
    attentionKey: "stock",
    matchNested: true,
  },
  {
    label: "Invoices",
    href: "/invoices",
    icon: FileText,
    description: "Upload and retrieve bills",
    group: "finance",
    countKey: "invoices",
    matchNested: true,
  },
  {
    label: "Petty cash",
    href: "/petty-cash",
    icon: Wallet,
    description: "Branch float, credits and spends",
    group: "finance",
    matchNested: true,
  },
  {
    label: "Employees",
    href: "/employees",
    icon: Users,
    description: "Staff, leave and attendance",
    group: "people",
    countKey: "employees",
    matchNested: true,
  },
  {
    label: "Admins",
    href: "/admins",
    icon: ShieldCheck,
    description: "Branch administrator accounts",
    group: "people",
    countKey: "admins",
    roles: ["ROOT_ADMIN"],
    matchNested: true,
  },
  {
    label: "Branches",
    href: "/branches",
    icon: Building2,
    description: "Locations and their status",
    group: "setup",
    countKey: "branches",
    roles: ["ROOT_ADMIN"],
    matchNested: true,
  },
  {
    // Types are org-wide and visible to everyone; any admin (root or branch) can add one.
    label: "Vehicle types",
    href: "/vehicle-types",
    icon: Tags,
    description: "Categories for the fleet",
    group: "setup",
  },
  {
    // Org-wide, same as vehicle types: visible to all, any admin can add.
    label: "Inventory types",
    href: "/inventory-types",
    icon: Tags,
    description: "Categories for stock",
    group: "setup",
  },
]

/** Filter the nav to the items a given role may access. */
export function navItemsForRole(role: UserRole | undefined): NavItem[] {
  return NAV_ITEMS.filter((item) => !item.roles || (role && item.roles.includes(role)))
}

/** Sidebar sections for a role, skipping any section left empty by role filtering. */
export function navGroupsForRole(role: UserRole | undefined) {
  const items = navItemsForRole(role)
  return MODULE_GROUPS.map((group) => ({
    ...group,
    items: items.filter((item) => item.group === group.id),
  })).filter((group) => group.items.length > 0)
}

/** Whether a nav item should render as active for the current pathname. */
export function isNavItemActive(item: NavItem, pathname: string): boolean {
  if (pathname === item.href) return true
  if (item.matchNested && pathname.startsWith(`${item.href}/`)) return true
  return false
}
