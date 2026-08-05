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

export interface NavItem {
  label: string
  href: string
  icon: LucideIcon
  /** Roles allowed to see this item. Omit = all authenticated roles. */
  roles?: UserRole[]
  /** Match nested routes (e.g. /employees/[id]) for active styling. */
  matchNested?: boolean
}

export const NAV_ITEMS: NavItem[] = [
  { label: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
  {
    label: "Branches",
    href: "/branches",
    icon: Building2,
    roles: ["ROOT_ADMIN"],
    matchNested: true,
  },
  {
    label: "Admins",
    href: "/admins",
    icon: ShieldCheck,
    roles: ["ROOT_ADMIN"],
    matchNested: true,
  },
  {
    label: "Employees",
    href: "/employees",
    icon: Users,
    matchNested: true,
  },
  {
    label: "Invoices",
    href: "/invoices",
    icon: FileText,
    matchNested: true,
  },
  {
    label: "Petty cash",
    href: "/petty-cash",
    icon: Wallet,
    matchNested: true,
  },
  {
    label: "Vehicles",
    href: "/vehicles",
    icon: Truck,
    matchNested: true,
  },
  {
    // Types are org-wide and visible to everyone; only ROOT_ADMIN can add one.
    label: "Vehicle types",
    href: "/vehicle-types",
    icon: Tags,
  },
  {
    label: "Inventory",
    href: "/inventories",
    icon: Boxes,
    matchNested: true,
  },
  {
    // Org-wide, same as vehicle types: visible to all, ROOT_ADMIN can add.
    label: "Inventory types",
    href: "/inventory-types",
    icon: Tags,
  },
]

/** Filter the nav to the items a given role may access. */
export function navItemsForRole(role: UserRole | undefined): NavItem[] {
  return NAV_ITEMS.filter((item) => !item.roles || (role && item.roles.includes(role)))
}

/** Whether a nav item should render as active for the current pathname. */
export function isNavItemActive(item: NavItem, pathname: string): boolean {
  if (pathname === item.href) return true
  if (item.matchNested && pathname.startsWith(`${item.href}/`)) return true
  return false
}
