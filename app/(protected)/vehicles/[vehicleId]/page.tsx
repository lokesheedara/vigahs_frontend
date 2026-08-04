"use client";

import * as React from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { ArrowLeftIcon, PencilIcon, Trash2, Truck } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { PageHeader } from "@/components/shared/page-header";
import { PageStagger } from "@/components/shared/page-stagger";
import { EmptyState, ErrorState, LoadingState } from "@/components/shared/data-states";
import { ActiveBadge } from "@/components/shared/status-badge";
import { DeleteVehicleDialog } from "@/components/vehicles/delete-vehicle-dialog";
import { VehicleFormDialog } from "@/components/vehicles/vehicle-form-dialog";
import { VehicleQuickActions } from "@/components/vehicles/vehicle-quick-actions";
import { useBranches } from "@/src/hooks/use-branches";
import { useCurrentUser } from "@/src/hooks/use-current-user";
import { useVehicleTypes } from "@/src/hooks/use-vehicle-types";
import { useDeleteVehicle, useVehicle } from "@/src/hooks/use-vehicles";
import { getApiErrorMessage, getApiErrorStatus } from "@/src/lib/api/errors";
import { isRootAdmin } from "@/src/lib/auth/roles";
import { formatDate, formatDateTime } from "@/src/lib/format";
import { formatEmiAmount, vehicleTypeNameLookup } from "@/src/lib/vehicles/format";

/** Label + value row for the details list. */
function DetailRow({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex items-start justify-between gap-4">
      <dt className="text-muted-foreground">{label}</dt>
      <dd className="text-right font-medium">{children}</dd>
    </div>
  );
}

export default function VehicleDetailPage() {
  const params = useParams<{ vehicleId: string }>();
  const vehicleId = params.vehicleId;
  const router = useRouter();

  const { data: user } = useCurrentUser();
  const isRoot = isRootAdmin(user);

  const vehicleQuery = useVehicle(vehicleId);
  const vehicle = vehicleQuery.data;

  // All types resolve the vehicle's own type (even if it was since deactivated);
  // the edit dialog only offers active ones.
  const allTypesQuery = useVehicleTypes(false);
  const activeTypesQuery = useVehicleTypes(true);
  const { data: branches = [], isLoading: branchesLoading } = useBranches(isRoot);

  const [editOpen, setEditOpen] = React.useState(false);
  const [deleteOpen, setDeleteOpen] = React.useState(false);

  const deleteVehicle = useDeleteVehicle({
    onSuccess: () => {
      toast.success("Vehicle deleted");
      setDeleteOpen(false);
      router.push("/vehicles");
    },
    onError: (error) => {
      toast.error(getApiErrorMessage(error, "Could not delete the vehicle."));
      setDeleteOpen(false);
    },
  });

  const typeName = React.useMemo(
    () => vehicleTypeNameLookup(allTypesQuery.data),
    [allTypesQuery.data],
  );

  const branchName = React.useMemo(() => {
    const byId = new Map(branches.map((branch) => [branch.id, branch.name]));
    return (id: string) => byId.get(id);
  }, [branches]);

  const backLink = (
    <Link
      href="/vehicles"
      className="inline-flex items-center gap-1 text-sm text-muted-foreground transition-colors hover:text-foreground"
    >
      <ArrowLeftIcon className="size-3.5" />
      Vehicles
    </Link>
  );

  if (vehicleQuery.isLoading) {
    return (
      <div className="space-y-6">
        {backLink}
        <LoadingState label="Loading vehicle…" />
      </div>
    );
  }

  if (vehicleQuery.isError) {
    const status = getApiErrorStatus(vehicleQuery.error);

    // 404 — deleted or never existed. 403 — a cross-branch access attempt.
    if (status === 404 || status === 403) {
      return (
        <div className="space-y-6">
          {backLink}
          <EmptyState
            icon={Truck}
            title={status === 404 ? "Vehicle not found" : "No access to this vehicle"}
            description={
              status === 404
                ? "This vehicle has been deleted, or the link is no longer valid."
                : "This vehicle belongs to another branch, so you cannot view it."
            }
            action={
              <Button size="sm" variant="outline" render={<Link href="/vehicles" />}>
                Back to vehicles
              </Button>
            }
          />
        </div>
      );
    }

    return (
      <div className="space-y-6">
        {backLink}
        <ErrorState error={vehicleQuery.error} onRetry={() => vehicleQuery.refetch()} />
      </div>
    );
  }

  if (!vehicle) return null;

  const branch = branchName(vehicle.branch_id);

  return (
    <PageStagger className="space-y-6">
      <PageHeader
        eyebrow={backLink}
        title={vehicle.registration_number}
        description={
          <span className="inline-flex flex-wrap items-center gap-2">
            <span className="capitalize">{typeName(vehicle.vehicle_type_id)}</span>
            {branch && (
              <>
                <span aria-hidden>·</span>
                <Link
                  href={`/branches/${vehicle.branch_id}`}
                  className="text-primary hover:underline"
                >
                  {branch}
                </Link>
              </>
            )}
            <ActiveBadge active={vehicle.is_active} />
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
              disabled={deleteVehicle.isPending}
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
              <DetailRow label="Registration">{vehicle.registration_number}</DetailRow>
              <DetailRow label="Type">
                <span className="capitalize">{typeName(vehicle.vehicle_type_id)}</span>
              </DetailRow>
              <DetailRow label="Make">{vehicle.make || "—"}</DetailRow>
              <DetailRow label="Model">{vehicle.model || "—"}</DetailRow>
              <DetailRow label="Purchase date">
                {vehicle.purchase_date ? formatDate(vehicle.purchase_date) : "—"}
              </DetailRow>
              <DetailRow label="EMI per month">
                <span className="tabular-nums">{formatEmiAmount(vehicle.emi_per_month)}</span>
              </DetailRow>
              <DetailRow label="EMIs remaining">
                <span className="tabular-nums">{vehicle.emis_remaining ?? "—"}</span>
              </DetailRow>
              <DetailRow label="Last inspection">
                {vehicle.last_inspection_date
                  ? formatDate(vehicle.last_inspection_date)
                  : "—"}
              </DetailRow>
              <Separator />
              <DetailRow label="Registered">{formatDateTime(vehicle.created_at)}</DetailRow>
              <DetailRow label="Last updated">{formatDateTime(vehicle.updated_at)}</DetailRow>
            </dl>

            {vehicle.notes && (
              <>
                <Separator className="my-4" />
                <p className="text-xs text-muted-foreground">Notes</p>
                <p className="mt-1 text-sm whitespace-pre-wrap">{vehicle.notes}</p>
              </>
            )}
          </CardContent>
        </Card>

        <VehicleQuickActions vehicle={vehicle} />
      </div>

      <VehicleFormDialog
        open={editOpen}
        onOpenChange={setEditOpen}
        vehicle={vehicle}
        vehicleTypes={activeTypesQuery.data ?? []}
        vehicleTypesLoading={activeTypesQuery.isLoading}
        showBranchSelector={isRoot}
        branches={branches}
        branchesLoading={branchesLoading}
      />

      <DeleteVehicleDialog
        vehicle={deleteOpen ? vehicle : null}
        onOpenChange={(open) => {
          if (!open) setDeleteOpen(false);
        }}
        onConfirm={() => deleteVehicle.mutate(vehicle.id)}
        isDeleting={deleteVehicle.isPending}
      />
    </PageStagger>
  );
}
