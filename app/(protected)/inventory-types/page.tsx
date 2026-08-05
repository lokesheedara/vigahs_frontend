import type { Metadata } from "next"

import { PageStagger } from "@/components/shared/page-stagger"
import { InventoryTypeManager } from "@/components/inventory-types/inventory-type-manager"

export const metadata: Metadata = {
  title: "Inventory types · Vigahs ERP",
  description: "Organization-wide inventory types shared by every branch.",
}

export default function InventoryTypesPage() {
  return (
    <PageStagger className="space-y-6">
      <InventoryTypeManager />
    </PageStagger>
  )
}
