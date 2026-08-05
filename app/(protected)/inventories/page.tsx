import type { Metadata } from "next"

import { PageHeader } from "@/components/shared/page-header"
import { PageStagger } from "@/components/shared/page-stagger"
import { InventoryManager } from "@/components/inventories/inventory-manager"

export const metadata: Metadata = {
  title: "Inventory · Vigahs ERP",
  description: "Register, browse and manage inventory items, stock, EMIs and inspections.",
}

export default function InventoriesPage() {
  return (
    <PageStagger className="space-y-6">
      <PageHeader
        title="Inventory"
        description="Everything the branch holds in stock, with EMI schedules and inspection history. Filter by type or status to narrow the list."
      />
      <InventoryManager />
    </PageStagger>
  )
}
