import type { Metadata } from "next";

import { PageHeader } from "@/components/shared/page-header";
import { PageStagger } from "@/components/shared/page-stagger";
import { BranchDirectory } from "@/components/branches/branch-directory";

export const metadata: Metadata = {
  title: "Branches · Vigahs ERP",
  description: "Every company location, with its admins and employees.",
};

export default function BranchesPage() {
  return (
    <PageStagger className="space-y-6">
      <PageHeader
        title="Branches"
        description="Every company location in your organization. Each branch has its own admins and employees."
      />
      <BranchDirectory />
    </PageStagger>
  );
}
