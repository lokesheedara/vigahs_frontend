import type { Metadata } from "next"

import { PageStagger } from "@/components/shared/page-stagger"
import { VehicleTypeManager } from "@/components/vehicle-types/vehicle-type-manager"

export const metadata: Metadata = {
  title: "Vehicle types · Vigahs ERP",
  description: "Organization-wide vehicle types shared by every branch.",
}

export default function VehicleTypesPage() {
  return (
    <PageStagger className="space-y-6">
      <VehicleTypeManager />
    </PageStagger>
  )
}
