"use client";

import * as React from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { ArrowLeftIcon, PencilIcon, Trash2, Wallet } from "lucide-react";
import { toast } from "sonner";

import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { PageHeader } from "@/components/shared/page-header";
import { PageStagger } from "@/components/shared/page-stagger";
import { EmptyState, ErrorState, LoadingState } from "@/components/shared/data-states";
import { DeletePettyCashDialog } from "@/components/petty-cash/delete-petty-cash-dialog";
import { EntryTypeBadge } from "@/components/petty-cash/entry-type-badge";
import { PettyCashFormDialog } from "@/components/petty-cash/petty-cash-form-dialog";
import { useBranches } from "@/src/hooks/use-branches";
import { useCurrentUser } from "@/src/hooks/use-current-user";
import { useDeletePettyCashEntry, usePettyCashEntry } from "@/src/hooks/use-petty-cash";
import { getApiErrorMessage, getApiErrorStatus } from "@/src/lib/api/errors";
import { formatDate, formatDateTime, formatMoney } from "@/src/lib/format";
import { formatSignedAmount } from "@/src/lib/petty-cash/format";
import { isRootAdmin } from "@/src/lib/auth/roles";
import { PETTY_CASH_ENTRY_TYPE_LABELS } from "@/src/types/petty-cash";

/** Label + value row for the details list. */
function DetailRow({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex items-start justify-between gap-4">
      <dt className="text-muted-foreground">{label}</dt>
      <dd className="text-right font-medium">{children}</dd>
    </div>
  );
}

export default function PettyCashEntryDetailPage() {
  const params = useParams<{ entryId: string }>();
  const entryId = params.entryId;
  const router = useRouter();

  const { data: user } = useCurrentUser();
  const isRoot = isRootAdmin(user);

  const entryQuery = usePettyCashEntry(entryId);
  const entry = entryQuery.data;

  const { data: branches = [], isLoading: branchesLoading } = useBranches(isRoot);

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

  const backLink = (
    <Link
      href="/petty-cash"
      className="inline-flex items-center gap-1 text-sm text-muted-foreground transition-colors hover:text-foreground"
    >
      <ArrowLeftIcon className="size-3.5" />
      Petty cash
    </Link>
  );

  if (entryQuery.isLoading) {
    return (
      <div className="space-y-6">
        {backLink}
        <LoadingState label="Loading entry…" />
      </div>
    );
  }

  if (entryQuery.isError) {
    const status = getApiErrorStatus(entryQuery.error);

    // 404 — deleted or never existed. 403 — a cross-branch access attempt.
    if (status === 404 || status === 403) {
      return (
        <div className="space-y-6">
          {backLink}
          <EmptyState
            icon={Wallet}
            title={status === 404 ? "Entry not found" : "No access to this entry"}
            description={
              status === 404
                ? "This petty cash entry has been deleted, or the link is no longer valid."
                : "This entry belongs to another branch, so you cannot view it."
            }
            action={
              <Button size="sm" variant="outline" render={<Link href="/petty-cash" />}>
                Back to petty cash
              </Button>
            }
          />
        </div>
      );
    }

    return (
      <div className="space-y-6">
        {backLink}
        <ErrorState error={entryQuery.error} onRetry={() => entryQuery.refetch()} />
      </div>
    );
  }

  if (!entry) return null;

  const branch = branchName(entry.branch_id);
  const isCredit = entry.entry_type === "CREDIT";

  return (
    <PageStagger className="space-y-6">
      <PageHeader
        eyebrow={backLink}
        title={formatSignedAmount(entry.entry_type, entry.amount)}
        description={
          <span className="inline-flex flex-wrap items-center gap-2">
            <EntryTypeBadge entryType={entry.entry_type} />
            <span aria-hidden>·</span>
            <span className="font-medium text-foreground">
              {formatDate(entry.entry_date)}
            </span>
            {entry.category && (
              <>
                <span aria-hidden>·</span>
                <span>{entry.category}</span>
              </>
            )}
            {branch && (
              <>
                <span aria-hidden>·</span>
                <Link
                  href={`/branches/${entry.branch_id}`}
                  className="text-primary hover:underline"
                >
                  {branch}
                </Link>
              </>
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

      <Card className="lg:max-w-2xl">
        <CardHeader>
          <CardTitle>Details</CardTitle>
        </CardHeader>
        <Separator />
        <CardContent className="pt-1">
          <dl className="space-y-2.5 text-sm">
            <DetailRow label="Movement">
              {PETTY_CASH_ENTRY_TYPE_LABELS[entry.entry_type]}
              <span className="ml-1 font-normal text-muted-foreground">
                {isCredit ? "(added to the float)" : "(spent from the float)"}
              </span>
            </DetailRow>
            <DetailRow label="Amount">
              <span
                className={cn(
                  "tabular-nums",
                  isCredit && "text-emerald-600 dark:text-emerald-300",
                )}
              >
                {formatMoney(entry.amount)}
              </span>
            </DetailRow>
            <DetailRow label="Entry date">{formatDate(entry.entry_date)}</DetailRow>
            <DetailRow label="Category">{entry.category || "—"}</DetailRow>
            <DetailRow label="Reference no.">{entry.reference_no || "—"}</DetailRow>
            <Separator />
            <DetailRow label="Recorded">{formatDateTime(entry.created_at)}</DetailRow>
            <DetailRow label="Last updated">{formatDateTime(entry.updated_at)}</DetailRow>
          </dl>

          {entry.description && (
            <>
              <Separator className="my-4" />
              <p className="text-xs text-muted-foreground">Description</p>
              <p className="mt-1 text-sm whitespace-pre-wrap">{entry.description}</p>
            </>
          )}
        </CardContent>
      </Card>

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
