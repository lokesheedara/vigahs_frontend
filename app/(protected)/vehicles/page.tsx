import type { Metadata } from "next"

import { PageHeader } from "@/components/shared/page-header"
import { PageStagger } from "@/components/shared/page-stagger"
import { VehicleManager } from "@/components/vehicles/vehicle-manager"

export const metadata: Metadata = {
  title: "Vehicles · Vigahs ERP",
  description: "Register, browse and manage fleet vehicles, EMIs and inspections.",
}

export default function VehiclesPage() {
  return (
    <PageStagger className="space-y-6">
      <PageHeader
        title="Vehicles"
        description="Your fleet, with EMI schedules and inspection history. Filter by type or status to narrow the list."
      />
      <VehicleManager />
    </PageStagger>
  )
}
