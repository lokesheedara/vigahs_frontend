"use client";

import * as React from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import {
  BanknoteIcon,
  CalendarIcon,
  CalendarRangeIcon,
  ClipboardCheckIcon,
  PencilIcon,
  Trash2,
  Truck,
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
import { ActiveBadge } from "@/components/shared/status-badge";
import { DeleteVehicleDialog } from "@/components/vehicles/delete-vehicle-dialog";
import { VehicleFormDialog } from "@/components/vehicles/vehicle-form-dialog";
import { VehicleQuickActions } from "@/components/vehicles/vehicle-quick-actions";
import { useBranches } from "@/src/hooks/use-branches";
import { useCurrentUser } from "@/src/hooks/use-current-user";
import { useVehicleTypes } from "@/src/hooks/use-vehicle-types";
import { useDeleteVehicle, useVehicle } from "@/src/hooks/use-vehicles";
import { getApiErrorMessage } from "@/src/lib/api/errors";
import { isRootAdmin } from "@/src/lib/auth/roles";
import {
  formatDate,
  formatDateTime,
  formatEmiAmount,
  typeNameLookup,
} from "@/src/lib/format";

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
    () => typeNameLookup(allTypesQuery.data),
    [allTypesQuery.data],
  );

  const branchName = React.useMemo(() => {
    const byId = new Map(branches.map((branch) => [branch.id, branch.name]));
    return (id: string) => byId.get(id);
  }, [branches]);

  if (vehicleQuery.isLoading || vehicleQuery.isError) {
    return (
      <DetailFallback
        listHref="/vehicles"
        listLabel="Vehicles"
        isLoading={vehicleQuery.isLoading}
        error={vehicleQuery.error}
        onRetry={() => vehicleQuery.refetch()}
        loadingLabel="Loading vehicle…"
        icon={Truck}
        notFound={{
          title: "Vehicle not found",
          description: "This vehicle has been deleted, or the link is no longer valid.",
        }}
        forbidden={{
          title: "No access to this vehicle",
          description: "This vehicle belongs to another branch, so you cannot view it.",
        }}
      />
    );
  }

  if (!vehicle) return null;

  const branch = branchName(vehicle.branch_id);

  return (
    <PageStagger className="space-y-6">
      <PageHeader
        eyebrow={<BackLink href="/vehicles">Vehicles</BackLink>}
        title={vehicle.registration_number}
        description={
          <span className="inline-flex flex-wrap items-center gap-2">
            <span className="capitalize">{typeName(vehicle.vehicle_type_id)}</span>
            {branch && (
              <Link href={`/branches/${vehicle.branch_id}`} className="text-sea hover:underline">
                {branch}
              </Link>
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

      <KpiRow
        label="Vehicle figures"
        items={[
          {
            label: "EMI per month",
            icon: BanknoteIcon,
            value: formatEmiAmount(vehicle.emi_per_month),
          },
          {
            label: "EMIs remaining",
            icon: CalendarRangeIcon,
            value: vehicle.emis_remaining ?? "—",
            caption: vehicle.emis_remaining === 0 ? "Fully paid" : undefined,
            tone: vehicle.emis_remaining === 0 ? "ok" : undefined,
          },
          {
            label: "Last inspection",
            icon: ClipboardCheckIcon,
            value: formatDate(vehicle.last_inspection_date),
          },
          {
            label: "Purchased",
            icon: CalendarIcon,
            value: formatDate(vehicle.purchase_date),
          },
        ]}
      />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <GlassPanel title="Details">
          <dl className="space-y-2.5 text-sm">
            <DetailRow label="Registration">{vehicle.registration_number}</DetailRow>
            <DetailRow label="Type">
              <span className="capitalize">{typeName(vehicle.vehicle_type_id)}</span>
            </DetailRow>
            <DetailRow label="Make">{vehicle.make || "—"}</DetailRow>
            <DetailRow label="Model">{vehicle.model || "—"}</DetailRow>
            <DetailDivider />
            <DetailRow label="Registered">{formatDateTime(vehicle.created_at)}</DetailRow>
            <DetailRow label="Last updated">{formatDateTime(vehicle.updated_at)}</DetailRow>
          </dl>

          {vehicle.notes && <DetailNotes>{vehicle.notes}</DetailNotes>}
        </GlassPanel>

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
