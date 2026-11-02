"use client"

import * as React from "react"
import { usePathname } from "next/navigation"
import { ChevronRightIcon, MenuIcon } from "lucide-react"

import { MODULE_GROUPS, NAV_ITEMS, isNavItemActive } from "../nav-config"
import { UserMenu } from "../user-menu"
import { AttentionMenu } from "./attention-menu"
import { QuickCreateMenu } from "./quick-create-menu"
import { ROUND_BUTTON } from "./round-button"
import { SearchPill } from "./search-pill"

interface ConsoleTopbarProps {
  drawerOpen: boolean
  onOpenDrawer: () => void
}

/**
 * Floating top bar: no bar of its own, just a search pill and a breadcrumb on
 * the left, and round buttons (create, attention) with the avatar block on
 * the right. Sticks to the top over a fade of the page field.
 */
export function ConsoleTopbar({ drawerOpen, onOpenDrawer }: Readonly<ConsoleTopbarProps>) {
  return (
    <header className="sticky top-(--shell-top) z-20 bg-background/85 backdrop-blur-md">
      <div className="mx-auto flex h-[4.5rem] w-full max-w-7xl items-center gap-3 px-4 sm:px-6 lg:px-8">
        <button
          type="button"
          onClick={onOpenDrawer}
          aria-label="Open menu"
          aria-expanded={drawerOpen}
          className={`${ROUND_BUTTON} lg:hidden`}
        >
          <MenuIcon aria-hidden />
        </button>

        <SearchPill className="w-full max-w-xs flex-1 lg:max-w-sm lg:flex-none" />
        <Breadcrumb />

        <div className="ml-auto flex items-center gap-2 sm:gap-2.5">
          <SingaporeDate />
          <QuickCreateMenu />
          <AttentionMenu />
          <UserMenu />
        </div>
      </div>
    </header>
  )
}

/** Where you are: the module's area and name, beside the search pill. */
function Breadcrumb() {
  const pathname = usePathname()
  const current = NAV_ITEMS.find((item) => isNavItemActive(item, pathname))
  const group = MODULE_GROUPS.find((g) => g.id === current?.group)

  return (
    <nav aria-label="Breadcrumb" className="hidden min-w-0 items-center gap-1.5 pl-2 text-sm md:flex">
      {group && (
        <>
          <span className="text-muted-foreground">{group.label}</span>
          <ChevronRightIcon className="size-3.5 shrink-0 text-muted-foreground/60" aria-hidden />
        </>
      )}
      <span aria-current="page" className="truncate font-medium text-foreground">
        {current?.label ?? "Console"}
      </span>
    </nav>
  )
}

/** Today's date at the yard, so branch staff abroad share one calendar. */
function SingaporeDate() {
  const [label, setLabel] = React.useState<string | null>(null)
  React.useEffect(() => {
    // Formatted on the client only, so the server render never disagrees.
    setLabel( // eslint-disable-line react-hooks/set-state-in-effect -- client-only clock value
      new Intl.DateTimeFormat("en-SG", {
        timeZone: "Asia/Singapore",
        weekday: "short",
        day: "numeric",
        month: "short",
      }).format(new Date())
    )
  }, [])
  if (!label) return null
  return <span className="mr-1 hidden text-sm text-muted-foreground tabular-nums xl:inline">{label}, Singapore</span>
}
