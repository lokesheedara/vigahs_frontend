"use client";

import * as React from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import {
  ArrowDownLeft,
  ArrowUpRight,
  CalendarIcon,
  HashIcon,
  PencilIcon,
  TagIcon,
  Trash2,
  Wallet,
} from "lucide-react";
import { toast } from "sonner";

import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { DetailRow, GlassPanel } from "@/components/shared/glass-panel";
import { PageHeader } from "@/components/shared/page-header";
import { PageStagger } from "@/components/shared/page-stagger";
import {
  BackLink,
  DetailDivider,
  DetailFallback,
  DetailNotes,
} from "@/components/module-kit/detail-fallback";
import { KpiRow } from "@/components/module-kit/kpi-row";
import { DeletePettyCashDialog } from "@/components/petty-cash/delete-petty-cash-dialog";
import { EntryTypeBadge } from "@/components/petty-cash/entry-type-badge";
import { PettyCashFormDialog } from "@/components/petty-cash/petty-cash-form-dialog";
import { ReceiptPanel } from "@/components/petty-cash/receipt-panel";
import { useBranches } from "@/src/hooks/use-branches";
import { useCurrentUser } from "@/src/hooks/use-current-user";
import { useDeletePettyCashEntry, usePettyCashEntry } from "@/src/hooks/use-petty-cash";
import { getApiErrorMessage } from "@/src/lib/api/errors";
import { useCurrency } from "@/src/hooks/use-currency";
import { formatDate, formatDateTime } from "@/src/lib/format";
import { formatSignedAmount } from "@/src/lib/petty-cash/format";
import { isRootAdmin } from "@/src/lib/auth/roles";
import { PETTY_CASH_ENTRY_TYPE_LABELS } from "@/src/types/petty-cash";

export default function PettyCashEntryDetailPage() {
  const params = useParams<{ entryId: string }>();
  const entryId = params.entryId;
  const router = useRouter();

  const { data: user } = useCurrentUser();
  const isRoot = isRootAdmin(user);

  const entryQuery = usePettyCashEntry(entryId);
  const entry = entryQuery.data;

  const { data: branches = [], isLoading: branchesLoading } = useBranches(isRoot);

  const { money } = useCurrency();
  const [editOpen, setEditOpen] = React.useState(false);
  const [deleteOpen, setDeleteOpen] = React.useState(false);

  const deleteEntry = useDeletePettyCashEntry({
    onSuccess: () => {
      toast.success("Petty cash entry deleted");
      setDeleteOpen(false);
      router.push("/petty-cash");
    },
    onError: (error) => {
      toast.error(getApiErrorMessage(error, "Could not delete the entry."));
      setDeleteOpen(false);
    },
  });

  const branchName = React.useMemo(() => {
    const byId = new Map(branches.map((branch) => [branch.id, branch.name]));
    return (id: string) => byId.get(id);
  }, [branches]);

  if (entryQuery.isLoading || entryQuery.isError) {
    return (
      <DetailFallback
        listHref="/petty-cash"
        listLabel="Petty cash"
        isLoading={entryQuery.isLoading}
        error={entryQuery.error}
        onRetry={() => entryQuery.refetch()}
        loadingLabel="Loading entry…"
        icon={Wallet}
        notFound={{
          title: "Entry not found",
          description: "This petty cash entry has been deleted, or the link is no longer valid.",
        }}
        forbidden={{
          title: "No access to this entry",
          description: "This entry belongs to another branch, so you cannot view it.",
        }}
      />
    );
  }

  if (!entry) return null;

  const branch = branchName(entry.branch_id);
  const amount = money(entry.amount, entry.branch_id);
  const isCredit = entry.entry_type === "CREDIT";

  return (
    <PageStagger className="space-y-6">
      <PageHeader
        eyebrow={<BackLink href="/petty-cash">Petty cash</BackLink>}
        title={formatSignedAmount(entry.entry_type, entry.amount)}
        description={
          <span className="inline-flex flex-wrap items-center gap-2">
            <EntryTypeBadge entryType={entry.entry_type} />
            <span className="font-medium text-foreground">
              {formatDate(entry.entry_date)}
            </span>
            {entry.category && <span>{entry.category}</span>}
            {branch && (
              <Link href={`/branches/${entry.branch_id}`} className="text-sea hover:underline">
                {branch}
              </Link>
            )}
          </span>
        }
        actions={
          <>
            <Button variant="outline" onClick={() => setEditOpen(true)}>
              <PencilIcon />
              Correct
            </Button>
            <Button
              variant="destructive"
              onClick={() => setDeleteOpen(true)}
              disabled={deleteEntry.isPending}
            >
              <Trash2 />
              Delete
            </Button>
          </>
        }
      />

      <KpiRow
        label="Entry figures"
        items={[
          {
            label: "Amount",
            icon: isCredit ? ArrowDownLeft : ArrowUpRight,
            value: amount,
            caption: isCredit ? "Added to the float" : "Spent from the float",
            tone: isCredit ? "ok" : "accent",
          },
          { label: "Entry date", icon: CalendarIcon, value: formatDate(entry.entry_date) },
          { label: "Category", icon: TagIcon, value: entry.category || "—" },
          { label: "Reference no.", icon: HashIcon, value: entry.reference_no || "—" },
        ]}
      />

      <GlassPanel title="Details" className="lg:max-w-2xl">
        <dl className="space-y-2.5 text-sm">
          <DetailRow label="Movement">
            {PETTY_CASH_ENTRY_TYPE_LABELS[entry.entry_type]}
            <span className="ml-1 font-normal text-muted-foreground">
              {isCredit ? "(added to the float)" : "(spent from the float)"}
            </span>
          </DetailRow>
          <DetailRow label="Amount">
            <span className={cn("tabular-nums", isCredit && "text-ok")}>
              {amount}
            </span>
          </DetailRow>
          <DetailDivider />
          <DetailRow label="Recorded">{formatDateTime(entry.created_at)}</DetailRow>
          <DetailRow label="Last updated">{formatDateTime(entry.updated_at)}</DetailRow>
        </dl>

        {entry.description && <DetailNotes label="Description">{entry.description}</DetailNotes>}
      </GlassPanel>

      <ReceiptPanel entry={entry} />

      <PettyCashFormDialog
        open={editOpen}
        onOpenChange={setEditOpen}
        entry={entry}
        showBranchSelector={isRoot}
        branches={branches}
        branchesLoading={branchesLoading}
      />

      <DeletePettyCashDialog
        entry={deleteOpen ? entry : null}
        onOpenChange={(open) => {
          if (!open) setDeleteOpen(false);
        }}
        onConfirm={() => deleteEntry.mutate(entry.id)}
        isDeleting={deleteEntry.isPending}
      />
    </PageStagger>
  );
}
