"use client"

import Image from "next/image"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { Globe, LogOutIcon, PanelLeftClose, PanelLeftOpen, type LucideIcon } from "lucide-react"

import logo from "@/public/logo.png"
import { cn } from "@/lib/utils"
import { Spinner } from "@/components/ui/spinner"
import { TooltipProvider } from "@/components/ui/tooltip"
import { useAuth } from "@/src/hooks/use-auth"
import { isNavItemActive, navGroupsForRole, navItemsForRole, type NavItem } from "./nav-config"
import { BranchSwitcher } from "./sidebar/branch-switcher"
import { NavLink, RowIcon, SIDEBAR_ROW, SIDEBAR_ROW_SHAPE } from "./sidebar/nav-link"
import { RailTooltip } from "./sidebar/rail-tooltip"
import { useModuleCounts } from "./use-module-counts"
import { useWatchScans } from "./use-watch-scans"

interface ConsoleSidebarProps {
  /** Icon-only rail. Ignored in the mobile drawer. */
  collapsed?: boolean
  onToggleCollapsed?: () => void
  /** Rendered inside the mobile drawer: always expanded, no collapse control. */
  inDrawer?: boolean
  /** Called after a link is followed, so the drawer can close. */
  onNavigate?: () => void
}

/**
 * The console's navigation, as a floating white panel: logo and branch
 * switcher on top; modules grouped by area with live counts and attention
 * badges; utility rows (website, collapse, log out) at the foot. Collapses
 * to an icon rail with tooltips.
 */
export function ConsoleSidebar({
  collapsed = false,
  onToggleCollapsed,
  inDrawer = false,
  onNavigate,
}: Readonly<ConsoleSidebarProps>) {
  const { user } = useAuth()
  const rail = collapsed && !inDrawer
  const padding = rail ? "px-2" : "px-3"

  return (
    <TooltipProvider>
      <div className="flex h-full flex-col overflow-hidden rounded-xl bg-sidebar text-sidebar-foreground shadow-raised">
        <SidebarBrand rail={rail} onNavigate={onNavigate} />

        <div className={cn("shrink-0 pb-3", padding)}>
          <BranchSwitcher rail={rail} />
        </div>

        <SidebarNav role={user?.role} rail={rail} inDrawer={inDrawer} onNavigate={onNavigate} />

        <div className={cn("shrink-0 space-y-0.5 border-t border-overlay/[0.06] py-2", padding)}>
          <FooterLink href="/" icon={Globe} label="View website" rail={rail} onNavigate={onNavigate} />
          {!inDrawer && onToggleCollapsed && (
            <CollapseToggle collapsed={collapsed} rail={rail} onToggle={onToggleCollapsed} />
          )}
          <SignOutRow rail={rail} />
        </div>
      </div>
    </TooltipProvider>
  )
}

function SidebarBrand({ rail, onNavigate }: Readonly<{ rail: boolean; onNavigate?: () => void }>) {
  return (
    <div className={cn("flex h-16 shrink-0 items-center", rail ? "justify-center px-2" : "px-5")}>
      <Link
        href="/dashboard"
        onClick={onNavigate}
        className="flex items-center gap-2.5 rounded-full outline-none focus-visible:ring-4 focus-visible:ring-ring/25"
        aria-label="Vigahs console home"
      >
        <Image
          src={logo}
          alt=""
          width={32}
          height={32}
          priority
          className="size-8 shrink-0 rounded-full bg-card object-contain ring-1 ring-overlay/10"
        />
        {!rail && (
          <span className="leading-none">
            <span className="block font-display text-lg font-semibold tracking-tight text-foreground">Vigahs</span>
            <span className="mt-0.5 block text-[11px] text-muted-foreground">Staff console</span>
          </span>
        )}
      </Link>
    </div>
  )
}

interface SidebarNavProps {
  role: Parameters<typeof navItemsForRole>[0]
  rail: boolean
  inDrawer: boolean
  onNavigate?: () => void
}

/** Grouped module links with their live counts and attention badges. */
function SidebarNav({ role, rail, inDrawer, onNavigate }: Readonly<SidebarNavProps>) {
  const pathname = usePathname()
  const { counts } = useModuleCounts()
  const { signals } = useWatchScans()
  const home = navItemsForRole(role).find((item) => !item.group)
  const layoutId = inDrawer ? "console-nav-active-drawer" : "console-nav-active"

  const renderItem = (item: NavItem) => (
    <li key={item.href}>
      <NavLink
        item={item}
        rail={rail}
        active={isNavItemActive(item, pathname)}
        count={item.countKey ? counts[item.countKey] : undefined}
        signal={item.attentionKey ? signals[item.attentionKey] : undefined}
        layoutId={layoutId}
        onNavigate={onNavigate}
      />
    </li>
  )

  return (
    <nav aria-label="Console" className={cn("min-h-0 flex-1 overflow-y-auto py-1", rail ? "px-2" : "px-3")}>
      {home && <ul>{renderItem(home)}</ul>}
      {navGroupsForRole(role).map((group) => (
        <div key={group.id} className="mt-3">
          {rail ? (
            <div className="mx-auto mb-2 h-px w-6 bg-overlay/[0.08]" aria-hidden />
          ) : (
            <p className="mb-1 px-3 text-xs text-muted-foreground/80">{group.label}</p>
          )}
          <ul className="space-y-0.5" aria-label={group.label}>
            {group.items.map(renderItem)}
          </ul>
        </div>
      ))}
    </nav>
  )
}

/** Utility row at the foot of the sidebar. */
const FOOTER_ROW = cn(SIDEBAR_ROW, "w-full text-muted-foreground hover:bg-overlay/[0.035] hover:text-foreground")

function footerRowClass(rail: boolean): string {
  return cn(FOOTER_ROW, rail ? SIDEBAR_ROW_SHAPE.rail : SIDEBAR_ROW_SHAPE.full)
}

interface FooterLinkProps {
  href: string
  icon: LucideIcon
  label: string
  rail: boolean
  onNavigate?: () => void
}

function FooterLink({ href, icon, label, rail, onNavigate }: Readonly<FooterLinkProps>) {
  return (
    <RailTooltip enabled={rail} content={label}>
      <Link href={href} onClick={onNavigate} aria-label={rail ? label : undefined} className={footerRowClass(rail)}>
        <RowIcon icon={icon} />
        {!rail && label}
      </Link>
    </RailTooltip>
  )
}

function CollapseToggle({ collapsed, rail, onToggle }: Readonly<{ collapsed: boolean; rail: boolean; onToggle: () => void }>) {
  const label = collapsed ? "Expand sidebar" : "Collapse sidebar"
  return (
    <RailTooltip enabled={rail} content={label}>
      <button type="button" onClick={onToggle} aria-label={label} className={footerRowClass(rail)}>
        <RowIcon icon={collapsed ? PanelLeftOpen : PanelLeftClose} />
        {!rail && "Collapse"}
      </button>
    </RailTooltip>
  )
}

const SIGN_OUT = "Log out"

/** One-click sign out, like the reference's "Log out" row. */
function SignOutRow({ rail }: Readonly<{ rail: boolean }>) {
  const { logout, isLoggingOut } = useAuth()
  return (
    <RailTooltip enabled={rail} content={SIGN_OUT}>
      <button
        type="button"
        onClick={() => {
          if (!isLoggingOut) void logout()
        }}
        disabled={isLoggingOut}
        aria-label={rail ? SIGN_OUT : undefined}
        className={cn(footerRowClass(rail), "hover:text-alarm disabled:opacity-60")}
      >
        {isLoggingOut ? (
          <span className="grid size-8 place-items-center">
            <Spinner className="text-alarm" />
          </span>
        ) : (
          <RowIcon icon={LogOutIcon} />
        )}
        {!rail && (isLoggingOut ? "Logging out…" : SIGN_OUT)}
      </button>
    </RailTooltip>
  )
}
