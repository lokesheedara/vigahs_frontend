import type { Metadata } from "next"

import { PageHeader } from "@/components/shared/page-header"
import { PageStagger } from "@/components/shared/page-stagger"
import { EmployeeManager } from "@/components/employees/employee-manager"

export const metadata: Metadata = {
  title: "Employees · Vigahs ERP",
  description: "The crew register: work passes, passports, safety cards and training.",
}

export default function EmployeesPage() {
  return (
    <PageStagger className="space-y-6">
      <PageHeader
        title="Employees"
        description="Your crew register, grouped by nationality. Expiring passes and cards are flagged so nothing lapses."
      />
      <EmployeeManager />
    </PageStagger>
  )
}
