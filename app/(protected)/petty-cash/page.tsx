import type { Metadata } from "next"

import { PageHeader } from "@/components/shared/page-header"
import { PageStagger } from "@/components/shared/page-stagger"
import { PettyCashManager } from "@/components/petty-cash/petty-cash-manager"

export const metadata: Metadata = {
  title: "Petty cash · Vigahs ERP",
  description: "Record petty cash credits and debits, and track each branch's float.",
}

export default function PettyCashPage() {
  return (
    <PageStagger className="space-y-6">
      <PageHeader
        title="Petty cash"
        description="Every credit into the branch float and every spend against it. Filter by movement, category or dates to narrow the ledger — the totals follow the filter."
      />
      <PettyCashManager />
    </PageStagger>
  )
}
