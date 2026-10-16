"use client"

import * as React from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { motion, useReducedMotion } from "framer-motion"
import { ChevronLeftIcon, ChevronRightIcon } from "lucide-react"

import { BrandMark } from "@/components/shared/brand-mark"
import { NAV_ITEMS, isNavItemActive } from "./nav-config"
import { ModuleSwitcher } from "./module-switcher"
import { UserMenu } from "./user-menu"
import { ThemeToggle } from "./theme-toggle"

const iconButton =
  "flex size-9 items-center justify-center rounded-lg border border-border bg-card text-muted-foreground shadow-raised transition-colors hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"

/**
 * App shell: a slim top bar over full-width content. Navigation lives in the
 * launcher on `/dashboard`; module pages show where you are, a back button to
 * the launcher and a quick-switch grid (see `ModuleSwitcher`).
 *
 * The red rule along the top edge is the seal's signal red, the only place the
 * brand red appears outside destructive actions.
 */
export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  const reduceMotion = useReducedMotion()
  const isHome = pathname === "/dashboard"
  const current = NAV_ITEMS.find(
    (item) => item.href !== "/dashboard" && isNavItemActive(item, pathname)
  )
  const CurrentIcon = current?.icon

  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-20 border-b border-border bg-card/85 backdrop-blur-md supports-[backdrop-filter]:bg-card/75">
        <div className="h-0.5 bg-signal" aria-hidden="true" />
        <div className="mx-auto flex h-16 w-full max-w-7xl items-center gap-3 px-4 sm:px-6">
          {!isHome && (
            <Link href="/dashboard" aria-label="Back to dashboard" className={iconButton}>
              <ChevronLeftIcon className="size-5" />
            </Link>
          )}

          <Link
            href="/dashboard"
            className={
              isHome
                ? "rounded-lg outline-none focus-visible:ring-2 focus-visible:ring-ring"
                : "hidden rounded-lg outline-none focus-visible:ring-2 focus-visible:ring-ring sm:block"
            }
          >
            <BrandMark compact={!isHome} />
          </Link>

          {current && CurrentIcon && (
            <>
              <ChevronRightIcon
                className="hidden size-4 shrink-0 text-muted-foreground/60 sm:block"
                aria-hidden="true"
              />
              <span className="flex min-w-0 items-center gap-2">
                <CurrentIcon className="size-4 shrink-0 text-primary" aria-hidden="true" />
                <span className="truncate font-heading text-[0.9375rem] font-semibold text-foreground">
                  {current.label}
                </span>
              </span>
            </>
          )}

          <div className="ml-auto flex items-center gap-2">
            {!isHome && <ModuleSwitcher />}
            <ThemeToggle />
            <div className="mx-1 h-6 w-px bg-border" aria-hidden="true" />
            <UserMenu />
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-7xl px-4 py-6 sm:px-6 lg:py-10">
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
  )
}
