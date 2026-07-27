"use client"

import * as React from "react"
import Image from "next/image"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { Dialog as DialogPrimitive } from "@base-ui/react/dialog"
import { motion, useReducedMotion } from "framer-motion"
import { MenuIcon } from "lucide-react"

import logo from "@/public/logo.png"
import { cn } from "@/lib/utils"
import { Badge } from "@/components/ui/badge"
import { useAuth } from "@/src/hooks/use-auth"
import { roleLabel } from "@/src/lib/auth/roles"
import { SidebarNav } from "./sidebar-nav"
import { UserMenu } from "./user-menu"
import { ThemeToggle } from "./theme-toggle"

function Brand({
  className,
  tone = "sidebar",
}: {
  className?: string
  /** "sidebar" sits on the navy rail; "default" sits on the light app surface. */
  tone?: "sidebar" | "default"
}) {
  return (
    <Link
      href="/dashboard"
      className={cn(
        "flex items-center gap-2.5 rounded-lg outline-none focus-visible:ring-2 focus-visible:ring-sidebar-ring",
        className
      )}
    >
      <Image
        src={logo}
        alt=""
        width={36}
        height={36}
        priority
        className="size-9 rounded-lg object-contain ring-1 ring-sidebar-border"
      />
      <span
        className={cn(
          "font-heading text-base font-semibold tracking-[0.18em]",
          tone === "sidebar" ? "text-sidebar-foreground" : "text-foreground"
        )}
      >
        VIGAHS
      </span>
    </Link>
  )
}

function SidebarBody({ onNavigate }: { onNavigate?: () => void }) {
  const { user } = useAuth()
  return (
    <div className="flex h-full flex-col gap-6 p-4">
      <div className="px-2 pt-1">
        <Brand />
      </div>
      <div className="flex-1 overflow-y-auto">
        <SidebarNav role={user?.role} onNavigate={onNavigate} />
      </div>
      {user && (
        <div className="rounded-xl border border-sidebar-border bg-sidebar-accent/40 p-3">
          <p className="truncate text-sm font-medium text-sidebar-foreground">
            {user.full_name}
          </p>
          <div className="mt-1.5">
            <Badge variant={user.role === "ROOT_ADMIN" ? "info" : "secondary"}>
              {roleLabel(user.role)}
            </Badge>
          </div>
        </div>
      )}
    </div>
  )
}

export function AppShell({ children }: { children: React.ReactNode }) {
  const [mobileOpen, setMobileOpen] = React.useState(false)
  const pathname = usePathname()
  const reduceMotion = useReducedMotion()

  return (
    <div className="min-h-screen bg-background">
      {/* Desktop sidebar */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 border-r border-sidebar-border bg-sidebar lg:block">
        <SidebarBody />
      </aside>

      {/* Mobile drawer */}
      <DialogPrimitive.Root open={mobileOpen} onOpenChange={setMobileOpen}>
        <DialogPrimitive.Portal>
          <DialogPrimitive.Backdrop className="fixed inset-0 z-40 bg-black/50 backdrop-blur-[1px] transition-opacity duration-200 data-ending-style:opacity-0 data-starting-style:opacity-0 lg:hidden" />
          <DialogPrimitive.Popup className="fixed inset-y-0 left-0 z-50 w-72 max-w-[80vw] border-r border-sidebar-border bg-sidebar shadow-2xl transition-transform duration-200 outline-none data-ending-style:-translate-x-full data-starting-style:-translate-x-full lg:hidden">
            <DialogPrimitive.Title className="sr-only">Navigation</DialogPrimitive.Title>
            <SidebarBody onNavigate={() => setMobileOpen(false)} />
          </DialogPrimitive.Popup>
        </DialogPrimitive.Portal>
      </DialogPrimitive.Root>

      {/* Main column */}
      <div className="lg:pl-64">
        <header className="sticky top-0 z-20 flex h-16 items-center gap-3 border-b border-border bg-background/80 px-4 backdrop-blur-md sm:px-6">
          <button
            type="button"
            onClick={() => setMobileOpen(true)}
            aria-label="Open navigation menu"
            className="flex size-9 items-center justify-center rounded-lg border border-border text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none lg:hidden"
          >
            <MenuIcon className="size-5" />
          </button>

          <div className="lg:hidden">
            <Brand tone="default" />
          </div>

          <div className="ml-auto flex items-center gap-2">
            <ThemeToggle />
            <div className="h-6 w-px bg-border" aria-hidden="true" />
            <UserMenu />
          </div>
        </header>

        <main className="mx-auto w-full max-w-7xl px-4 py-6 sm:px-6 lg:py-8">
          {/* Gentle per-route crossfade; pages layer their own content
              stagger on top (see PageStagger). */}
          <motion.div
            key={pathname}
            initial={reduceMotion ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.2, ease: "easeOut" }}
          >
            {children}
          </motion.div>
        </main>
      </div>
    </div>
  )
}
