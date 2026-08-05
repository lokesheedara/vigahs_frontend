"use client";

import * as React from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { ArrowLeftIcon, Boxes, PencilIcon, Trash2 } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { PageHeader } from "@/components/shared/page-header";
import { PageStagger } from "@/components/shared/page-stagger";
import { EmptyState, ErrorState, LoadingState } from "@/components/shared/data-states";
import { ActiveBadge } from "@/components/shared/status-badge";
import { DeleteInventoryDialog } from "@/components/inventories/delete-inventory-dialog";
import { InventoryFormDialog } from "@/components/inventories/inventory-form-dialog";
import { InventoryQuickActions } from "@/components/inventories/inventory-quick-actions";
import { useBranches } from "@/src/hooks/use-branches";
import { useCurrentUser } from "@/src/hooks/use-current-user";
import { useInventoryTypes } from "@/src/hooks/use-inventory-types";
import { useDeleteInventoryItem, useInventoryItem } from "@/src/hooks/use-inventories";
import { getApiErrorMessage, getApiErrorStatus } from "@/src/lib/api/errors";
import { isRootAdmin } from "@/src/lib/auth/roles";
import {
  formatDate,
  formatDateTime,
  formatEmiAmount,
  typeNameLookup,
} from "@/src/lib/format";
import { formatQuantity } from "@/src/lib/inventories/format";

/** Label + value row for the details list. */
function DetailRow({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex items-start justify-between gap-4">
      <dt className="text-muted-foreground">{label}</dt>
      <dd className="text-right font-medium">{children}</dd>
    </div>
  );
}

export default function InventoryItemDetailPage() {
  const params = useParams<{ itemId: string }>();
  const itemId = params.itemId;
  const router = useRouter();

  const { data: user } = useCurrentUser();
  const isRoot = isRootAdmin(user);

  const itemQuery = useInventoryItem(itemId);
  const item = itemQuery.data;

  // All types resolve the item's own type (even if it was since deactivated);
  // the edit dialog only offers active ones.
  const allTypesQuery = useInventoryTypes(false);
  const activeTypesQuery = useInventoryTypes(true);
  const { data: branches = [], isLoading: branchesLoading } = useBranches(isRoot);

  const [editOpen, setEditOpen] = React.useState(false);
  const [deleteOpen, setDeleteOpen] = React.useState(false);

  const deleteItem = useDeleteInventoryItem({
    onSuccess: () => {
      toast.success("Inventory item deleted");
      setDeleteOpen(false);
      router.push("/inventories");
    },
    onError: (error) => {
      toast.error(getApiErrorMessage(error, "Could not delete the item."));
      setDeleteOpen(false);
    },
  });

  const typeName = React.useMemo(
    () => typeNameLookup(allTypesQuery.data),
    [allTypesQuery.data],
  );

  const branchName = React.useMemo(() => {
    const byId = new Map(branches.map((branch) => [branch.id, branch.name]));
    return (id: string) => byId.get(id);
  }, [branches]);

  const backLink = (
    <Link
      href="/inventories"
      className="inline-flex items-center gap-1 text-sm text-muted-foreground transition-colors hover:text-foreground"
    >
      <ArrowLeftIcon className="size-3.5" />
      Inventory
    </Link>
  );

  if (itemQuery.isLoading) {
    return (
      <div className="space-y-6">
        {backLink}
        <LoadingState label="Loading item…" />
      </div>
    );
  }

  if (itemQuery.isError) {
    const status = getApiErrorStatus(itemQuery.error);

    // 404 — deleted or never existed. 403 — a cross-branch access attempt.
    if (status === 404 || status === 403) {
      return (
        <div className="space-y-6">
          {backLink}
          <EmptyState
            icon={Boxes}
            title={status === 404 ? "Item not found" : "No access to this item"}
            description={
              status === 404
                ? "This inventory item has been deleted, or the link is no longer valid."
                : "This item belongs to another branch, so you cannot view it."
            }
            action={
              <Button size="sm" variant="outline" render={<Link href="/inventories" />}>
                Back to inventory
              </Button>
            }
          />
        </div>
      );
    }

    return (
      <div className="space-y-6">
        {backLink}
        <ErrorState error={itemQuery.error} onRetry={() => itemQuery.refetch()} />
      </div>
    );
  }

  if (!item) return null;

  const branch = branchName(item.branch_id);

  return (
    <PageStagger className="space-y-6">
      <PageHeader
        eyebrow={backLink}
        title={item.name}
        description={
          <span className="inline-flex flex-wrap items-center gap-2">
            <span className="font-medium text-foreground">{item.item_code}</span>
            <span aria-hidden>·</span>
            <span className="capitalize">{typeName(item.inventory_type_id)}</span>
            {branch && (
              <>
                <span aria-hidden>·</span>
                <Link
                  href={`/branches/${item.branch_id}`}
                  className="text-primary hover:underline"
                >
                  {branch}
                </Link>
              </>
            )}
            <ActiveBadge active={item.is_active} />
          </span>
        }
        actions={
          <>
            <Button variant="outline" onClick={() => setEditOpen(true)}>
              <PencilIcon />
              Edit
            </Button>
            <Button
              variant="destructive"
              onClick={() => setDeleteOpen(true)}
              disabled={deleteItem.isPending}
            >
              <Trash2 />
              Delete
            </Button>
          </>
        }
      />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Details</CardTitle>
          </CardHeader>
          <Separator />
          <CardContent className="pt-1">
            <dl className="space-y-2.5 text-sm">
              <DetailRow label="Item code">{item.item_code}</DetailRow>
              <DetailRow label="Name">{item.name}</DetailRow>
              <DetailRow label="Type">
                <span className="capitalize">{typeName(item.inventory_type_id)}</span>
              </DetailRow>
              <DetailRow label="Quantity">
                <span className="tabular-nums">
                  {formatQuantity(item.quantity, item.unit)}
                </span>
              </DetailRow>
              <DetailRow label="Make">{item.make || "—"}</DetailRow>
              <DetailRow label="Model">{item.model || "—"}</DetailRow>
              <DetailRow label="Purchase date">
                {item.purchase_date ? formatDate(item.purchase_date) : "—"}
              </DetailRow>
              <DetailRow label="EMI per month">
                <span className="tabular-nums">{formatEmiAmount(item.emi_per_month)}</span>
              </DetailRow>
              <DetailRow label="EMIs remaining">
                <span className="tabular-nums">{item.emis_remaining ?? "—"}</span>
              </DetailRow>
              <DetailRow label="Last inspection">
                {item.last_inspection_date ? formatDate(item.last_inspection_date) : "—"}
              </DetailRow>
              <Separator />
              <DetailRow label="Registered">{formatDateTime(item.created_at)}</DetailRow>
              <DetailRow label="Last updated">{formatDateTime(item.updated_at)}</DetailRow>
            </dl>

            {item.notes && (
              <>
                <Separator className="my-4" />
                <p className="text-xs text-muted-foreground">Notes</p>
                <p className="mt-1 text-sm whitespace-pre-wrap">{item.notes}</p>
              </>
            )}
          </CardContent>
        </Card>

        <InventoryQuickActions item={item} />
      </div>

      <InventoryFormDialog
        open={editOpen}
        onOpenChange={setEditOpen}
        item={item}
        inventoryTypes={activeTypesQuery.data ?? []}
        inventoryTypesLoading={activeTypesQuery.isLoading}
        showBranchSelector={isRoot}
        branches={branches}
        branchesLoading={branchesLoading}
      />

      <DeleteInventoryDialog
        item={deleteOpen ? item : null}
        onOpenChange={(open) => {
          if (!open) setDeleteOpen(false);
        }}
        onConfirm={() => deleteItem.mutate(item.id)}
        isDeleting={deleteItem.isPending}
      />
    </PageStagger>
  );
}
