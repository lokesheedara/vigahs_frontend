"use client";

import * as React from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import {
  BanknoteIcon,
  Boxes,
  CalendarRangeIcon,
  ClipboardCheckIcon,
  PackageIcon,
  PencilIcon,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";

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
import { StockChip } from "@/components/inventories/stock-chip";
import { DeleteInventoryDialog } from "@/components/inventories/delete-inventory-dialog";
import { InventoryFormDialog } from "@/components/inventories/inventory-form-dialog";
import { InventoryQuickActions } from "@/components/inventories/inventory-quick-actions";
import { useBranches } from "@/src/hooks/use-branches";
import { useCurrentUser } from "@/src/hooks/use-current-user";
import { useInventoryTypes } from "@/src/hooks/use-inventory-types";
import { useDeleteInventoryItem, useInventoryItem } from "@/src/hooks/use-inventories";
import { getApiErrorMessage } from "@/src/lib/api/errors";
import { isRootAdmin } from "@/src/lib/auth/roles";
import {
  formatDate,
  formatDateTime,
  formatEmiAmount,
  typeNameLookup,
} from "@/src/lib/format";
import { formatQuantity } from "@/src/lib/inventories/format";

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

  if (itemQuery.isLoading || itemQuery.isError) {
    return (
      <DetailFallback
        listHref="/inventories"
        listLabel="Inventory"
        isLoading={itemQuery.isLoading}
        error={itemQuery.error}
        onRetry={() => itemQuery.refetch()}
        loadingLabel="Loading item…"
        icon={Boxes}
        notFound={{
          title: "Item not found",
          description: "This inventory item has been deleted, or the link is no longer valid.",
        }}
        forbidden={{
          title: "No access to this item",
          description: "This item belongs to another branch, so you cannot view it.",
        }}
      />
    );
  }

  if (!item) return null;

  const branch = branchName(item.branch_id);

  return (
    <PageStagger className="space-y-6">
      <PageHeader
        eyebrow={<BackLink href="/inventories">Inventory</BackLink>}
        title={item.name}
        description={
          <span className="inline-flex flex-wrap items-center gap-2">
            <span className="font-medium text-foreground">{item.item_code}</span>
            <span className="capitalize">{typeName(item.inventory_type_id)}</span>
            {branch && (
              <Link href={`/branches/${item.branch_id}`} className="text-sea hover:underline">
                {branch}
              </Link>
            )}
            <StockChip item={item} />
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

      <KpiRow
        label="Item figures"
        items={[
          {
            label: "In stock",
            icon: PackageIcon,
            value: formatQuantity(item.quantity, item.unit),
            caption: item.quantity === 0 ? "Out of stock" : undefined,
            tone: item.quantity === 0 ? "alarm" : undefined,
          },
          {
            label: "EMI per month",
            icon: BanknoteIcon,
            value: formatEmiAmount(item.emi_per_month),
          },
          {
            label: "EMIs remaining",
            icon: CalendarRangeIcon,
            value: item.emis_remaining ?? "—",
          },
          {
            label: "Last inspection",
            icon: ClipboardCheckIcon,
            value: formatDate(item.last_inspection_date),
          },
        ]}
      />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <GlassPanel title="Details">
          <dl className="space-y-2.5 text-sm">
            <DetailRow label="Item code">{item.item_code}</DetailRow>
            <DetailRow label="Name">{item.name}</DetailRow>
            <DetailRow label="Type">
              <span className="capitalize">{typeName(item.inventory_type_id)}</span>
            </DetailRow>
            <DetailRow label="Make">{item.make || "—"}</DetailRow>
            <DetailRow label="Model">{item.model || "—"}</DetailRow>
            <DetailRow label="Purchase date">
              {item.purchase_date ? formatDate(item.purchase_date) : "—"}
            </DetailRow>
            <DetailDivider />
            <DetailRow label="Registered">{formatDateTime(item.created_at)}</DetailRow>
            <DetailRow label="Last updated">{formatDateTime(item.updated_at)}</DetailRow>
          </dl>

          {item.notes && <DetailNotes>{item.notes}</DetailNotes>}
        </GlassPanel>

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
