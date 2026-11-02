"use client"

import Link from "next/link"
import {
  Boxes,
  Building2,
  FileUp,
  Plus,
  ShieldCheck,
  Truck,
  UserPlus,
  Wallet,
  Zap,
  type LucideIcon,
} from "lucide-react"

import { cn } from "@/lib/utils"
import { useCreateIntentStore, type CreateKind } from "@/src/stores/create-intent-store"
import { OverviewPanel } from "./panel"

interface Action {
  label: string
  hint: string
  href: string
  icon: LucideIcon
  /** Opens the module's create dialog on arrival. */
  kind: CreateKind
}

const PRIMARY: Action[] = [
  { label: "Add vehicle", hint: "Register a truck or van", href: "/vehicles", icon: Truck, kind: "vehicle" },
  { label: "Record petty cash", hint: "Log a top-up or spend", href: "/petty-cash", icon: Wallet, kind: "petty-cash" },
]

const SECONDARY: Action[] = [
  { label: "Add stock item", hint: "Gear and consumables", href: "/inventories", icon: Boxes, kind: "inventory" },
  { label: "Upload invoice", hint: "PDF or Excel", href: "/invoices", icon: FileUp, kind: "invoice" },
  { label: "Add employee", hint: "Leave and attendance", href: "/employees", icon: UserPlus, kind: "employee" },
]

const ROOT_ONLY: Action[] = [
  { label: "Add branch", hint: "Open a new location", href: "/branches", icon: Building2, kind: "branch" },
  { label: "Add admin", hint: "Delegate a branch", href: "/admins", icon: ShieldCheck, kind: "admin" },
]

/** Shortcuts that open the create dialog of the modules people use most. */
export function QuickActions({ root = false, className }: { root?: boolean; className?: string }) {
  const request = useCreateIntentStore((s) => s.request)
  const secondary = root ? [...SECONDARY, ...ROOT_ONLY] : SECONDARY
  return (
    <OverviewPanel title="Quick actions" icon={Zap} description="Jump straight into the day’s paperwork" className={className}>
      <div className="grid gap-2.5 sm:grid-cols-2">
        {PRIMARY.map((action) => (
          <Link
            key={action.href}
            href={action.href}
            onClick={() => request(action.kind)}
            className="brand-gradient group flex items-center gap-3 rounded-xl px-4 py-3 text-primary-foreground shadow-[0_8px_24px_-8px_color-mix(in_oklab,var(--p-bronze)_55%,transparent)] transition-[filter,box-shadow] outline-none hover:shadow-[0_10px_30px_-8px_color-mix(in_oklab,var(--p-bronze)_70%,transparent)] hover:brightness-[1.07] focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card"
          >
            <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-abyss/15">
              <Plus className="size-4" aria-hidden />
            </span>
            <span className="min-w-0">
              <span className="block text-sm font-semibold">{action.label}</span>
              <span className="block truncate text-xs text-primary-foreground/70">{action.hint}</span>
            </span>
          </Link>
        ))}
      </div>
      <ul className={cn("mt-3 grid grid-cols-1 gap-1 sm:grid-cols-2")}>
        {secondary.map((action) => (
          <li key={action.href}>
            <Link
              href={action.href}
              onClick={() => request(action.kind)}
              className="group flex items-center gap-3 rounded-xl border border-white/[0.06] bg-white/[0.02] px-3 py-2.5 transition-colors outline-none hover:border-white/[0.12] hover:bg-white/[0.05] focus-visible:ring-2 focus-visible:ring-ring"
            >
              <action.icon className="size-4 shrink-0 text-sea" aria-hidden />
              <span className="min-w-0">
                <span className="block truncate text-sm font-medium text-foreground">{action.label}</span>
                <span className="block truncate text-xs text-muted-foreground">{action.hint}</span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </OverviewPanel>
  )
}
