import type { Metadata } from "next"

import { PageHeader } from "@/components/shared/page-header"
import { PageStagger } from "@/components/shared/page-stagger"
import { InvoiceManager } from "@/components/invoices/invoice-manager"

export const metadata: Metadata = {
  title: "Invoices · Vigahs ERP",
  description: "Upload, browse, download and manage invoices.",
}

export default function InvoicesPage() {
  return (
    <PageStagger className="space-y-6">
      <PageHeader
        title="Invoices"
        description="Upload, filter, download and manage invoice files."
      />
      <InvoiceManager />
    </PageStagger>
  )
}
