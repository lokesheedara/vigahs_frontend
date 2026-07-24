import type { Metadata } from "next"

import { PageHeader } from "@/components/shared/page-header"
import { InvoiceManager } from "@/components/invoices/invoice-manager"

export const metadata: Metadata = {
  title: "Invoices · Vigahs ERP",
  description: "Upload, browse, download and manage invoices.",
}

export default function InvoicesPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        title="Invoices"
        description="Upload, filter, download and manage invoice files."
      />
      <InvoiceManager />
    </div>
  )
}
