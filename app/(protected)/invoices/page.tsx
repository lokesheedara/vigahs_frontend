import type { Metadata } from "next"
import Link from "next/link"
import { ChevronLeft } from "lucide-react"

import { InvoiceManager } from "@/components/invoices/invoice-manager"

export const metadata: Metadata = {
  title: "Invoices · Vigahs ERP",
  description: "Upload, browse, download and manage invoices.",
}

export default function InvoicesPage() {
  return (
    <div className="container mx-auto flex flex-col gap-8 p-6 md:p-8">
      <header className="flex flex-col gap-2">
        <Link
          href="/dashboard"
          className="inline-flex w-fit items-center gap-1 text-sm text-muted-foreground transition-colors hover:text-foreground"
        >
          <ChevronLeft className="size-4" />
          Back to dashboard
        </Link>
        <div>
          <h1 className="font-heading text-2xl font-semibold tracking-tight">
            Invoices
          </h1>
          <p className="text-sm text-muted-foreground">
            Upload, filter, download and manage invoice files.
          </p>
        </div>
      </header>

      <InvoiceManager />
    </div>
  )
}
