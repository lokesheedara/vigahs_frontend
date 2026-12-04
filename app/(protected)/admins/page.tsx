import type { Metadata } from "next";

import { PageHeader } from "@/components/shared/page-header";
import { PageStagger } from "@/components/shared/page-stagger";
import { AdminDirectory } from "@/components/admins/admin-directory";

export const metadata: Metadata = {
  title: "Branch admins · Vigahs ERP",
  description: "Administrators who manage employees and leave within a single branch.",
};

export default function AdminsPage() {
  return (
    <PageStagger className="space-y-6">
      <PageHeader
        title="Branch admins"
        description="Administrators who manage employees and leave within a single branch."
      />
      <AdminDirectory />
    </PageStagger>
  );
}
