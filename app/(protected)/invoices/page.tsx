import type { Metadata } from "next"

import { PageHeader } from "@/components/shared/page-header"
import { PageStagger } from "@/components/shared/page-stagger"
import { InvoicesWorkspace } from "@/components/invoices/invoices-workspace"
import { firstParam, parseTabParam } from "@/src/lib/invoice-register/url"
import { parseYearParam } from "@/src/lib/invoice-register/years"

export const metadata: Metadata = {
  title: "Invoices · Vigahs ERP",
  description: "The yearly invoice register and the uploaded invoice files.",
}

interface InvoicesPageProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>
}

export default async function InvoicesPage({ searchParams }: InvoicesPageProps) {
  const params = await searchParams
  const currentYear = new Date().getFullYear()

  return (
    <PageStagger className="space-y-6">
      <PageHeader
        title="Invoices"
        description="The invoice register by year — amounts, credit notes and what was settled — linked to the uploaded invoice files."
      />
      <InvoicesWorkspace
        initialTab={parseTabParam(firstParam(params.tab))}
        initialYear={parseYearParam(firstParam(params.year), currentYear)}
        currentYear={currentYear}
      />
    </PageStagger>
  )
}
