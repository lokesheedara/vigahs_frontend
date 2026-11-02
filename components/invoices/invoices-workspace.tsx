"use client"

import * as React from "react"
import { FileStack, ReceiptText } from "lucide-react"

import { Tabs, TabsList, TabsPanel, TabsTab } from "@/components/ui/tabs"
import { InvoiceManager } from "@/components/invoices/invoice-manager"
import { InvoiceRegister } from "@/components/invoices/register/invoice-register"
import {
  buildInvoicesQuery,
  isInvoiceTab,
  type InvoiceTab,
} from "@/src/lib/invoice-register/url"
import { useCreateIntentStore } from "@/src/stores/create-intent-store"

interface InvoicesWorkspaceProps {
  initialTab: InvoiceTab
  initialYear: number
  /** The year the URL omits (the current one), resolved on the server. */
  currentYear: number
}

/**
 * Register (default) and Documents tabs. The active tab and the register year
 * live in the query string so a view can be bookmarked; the URL is updated in
 * place (no navigation, no refetch).
 */
export function InvoicesWorkspace({ initialTab, initialYear, currentYear }: InvoicesWorkspaceProps) {
  const [tab, setTab] = React.useState<InvoiceTab>(initialTab)
  const [year, setYear] = React.useState(initialYear)

  // "Upload invoice" from the palette or quick-create menu: show Documents so
  // its manager mounts and consumes the request (opening the upload dialog).
  const uploadRequested = useCreateIntentStore((s) => s.pending?.kind === "invoice")
  if (uploadRequested && tab !== "documents") setTab("documents")

  const syncUrl = (next: { tab: InvoiceTab; year: number }) => {
    const query = buildInvoicesQuery(window.location.search, { ...next, currentYear })
    window.history.replaceState(null, "", `${window.location.pathname}${query}`)
  }

  const changeTab = (value: unknown) => {
    if (!isInvoiceTab(value)) return
    setTab(value)
    syncUrl({ tab: value, year })
  }

  const changeYear = (value: number) => {
    setYear(value)
    syncUrl({ tab, year: value })
  }

  return (
    <Tabs value={tab} onValueChange={changeTab}>
      <TabsList aria-label="Invoice views">
        <TabsTab value="register">
          <ReceiptText />
          Register
        </TabsTab>
        <TabsTab value="documents">
          <FileStack />
          Documents
        </TabsTab>
      </TabsList>
      <TabsPanel value="register">
        <InvoiceRegister year={year} onYearChange={changeYear} />
      </TabsPanel>
      <TabsPanel value="documents">
        <InvoiceManager />
      </TabsPanel>
    </Tabs>
  )
}
