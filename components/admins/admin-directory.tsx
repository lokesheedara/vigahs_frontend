"use client"

import * as React from "react"
import { CircleCheckIcon, CirclePauseIcon, LogInIcon, PlusIcon, ShieldCheck } from "lucide-react"

import { Button } from "@/components/ui/button"
import { SegmentedControl } from "@/components/ui/segmented-control"
import { EmptyState, ErrorState, LoadingState } from "@/components/shared/data-states"
import { KpiRow, type Kpi } from "@/components/module-kit/kpi-row"
import { ListPanel, ListToolbar } from "@/components/module-kit/list-panel"
import { AdminDetailCard } from "@/components/admins/admin-detail-card"
import { AdminFormDialog } from "@/components/admins/admin-form-dialog"
import { AdminList } from "@/components/admins/admin-list"
import { ResetPasswordDialog } from "@/components/admins/reset-password-dialog"
import { useAdmins } from "@/src/hooks/use-admins"
import { useBranches } from "@/src/hooks/use-branches"
import { useCreateIntent } from "@/src/hooks/use-create-intent"
import type { Admin } from "@/src/types/domain"

type StatusSegment = "all" | "active" | "inactive"

const MATCHES: Record<StatusSegment, (admin: Admin) => boolean> = {
  all: () => true,
  active: (admin) => admin.is_active,
  inactive: (admin) => !admin.is_active,
}

function adminKpis(admins: readonly Admin[] | undefined): Kpi[] {
  const count = (match: (admin: Admin) => boolean) => (admins ? admins.filter(match).length : null)
  const neverSignedIn = count((admin) => admin.last_login_at === null)
  return [
    { label: "Admins", icon: ShieldCheck, value: count(MATCHES.all), caption: "Across all branches" },
    { label: "Active", icon: CircleCheckIcon, value: count(MATCHES.active), tone: "ok", caption: "Can sign in" },
    { label: "Inactive", icon: CirclePauseIcon, value: count(MATCHES.inactive), caption: "Access paused" },
    {
      label: "Never signed in",
      icon: LogInIcon,
      value: neverSignedIn,
      caption: "Awaiting first sign-in",
      tone: neverSignedIn ? "caution" : undefined,
    },
  ]
}

/**
 * The admins page body: KPI cards, then a list + detail split — admins as
 * tiles on the left, the chosen admin's card (with its actions) on the right.
 */
export function AdminDirectory() {
  const adminsQuery = useAdmins()
  const branchesQuery = useBranches()
  const admins = adminsQuery.data

  const [segment, setSegment] = React.useState<StatusSegment>("all")
  const [selectedId, setSelectedId] = React.useState<string>()
  const [createOpen, setCreateOpen] = React.useState(false)
  const [resetting, setResetting] = React.useState<Admin | null>(null)
  // "Add admin" from the command palette or the sidebar's quick create.
  useCreateIntent("admin", () => setCreateOpen(true))

  const branchName = React.useMemo(() => {
    const map = new Map((branchesQuery.data ?? []).map((b) => [b.id, b.name]))
    return (id: string | null) => (id ? (map.get(id) ?? "—") : "—")
  }, [branchesQuery.data])

  const all = admins ?? []
  const shown = all.filter(MATCHES[segment])
  // The chosen admin, falling back to the first one in view.
  const selected = shown.find((admin) => admin.id === selectedId) ?? shown[0]
  const options = [
    { value: "all", label: "All", count: all.length },
    { value: "active", label: "Active", count: all.filter(MATCHES.active).length },
    { value: "inactive", label: "Inactive", count: all.filter(MATCHES.inactive).length },
  ] as const

  let content: React.ReactNode
  if (adminsQuery.isLoading) content = <LoadingState label="Loading admins…" />
  else if (adminsQuery.isError) {
    content = <ErrorState error={adminsQuery.error} onRetry={() => adminsQuery.refetch()} />
  } else if (shown.length === 0 || !selected) {
    content = (
      <EmptyState
        icon={ShieldCheck}
        title={all.length === 0 ? "No admins yet" : "No admins match"}
        description="Create branch admins to delegate day-to-day management."
      />
    )
  } else {
    content = (
      <div className="grid gap-5 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
        <AdminList
          admins={shown}
          selectedId={selected.id}
          onSelect={(admin) => setSelectedId(admin.id)}
          branchName={branchName}
        />
        <div className="lg:sticky lg:top-4 lg:self-start">
          <AdminDetailCard admin={selected} branchName={branchName} onResetPassword={setResetting} />
        </div>
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-6">
      <KpiRow label="Admins at a glance" items={adminKpis(admins)} />
      <ListPanel
        label="Admins list"
        toolbar={
          <ListToolbar
            actions={
              <Button onClick={() => setCreateOpen(true)}>
                <PlusIcon />
                New admin
              </Button>
            }
          >
            <SegmentedControl aria-label="Status" options={options} value={segment} onValueChange={setSegment} />
          </ListToolbar>
        }
      >
        {content}
      </ListPanel>

      <AdminFormDialog open={createOpen} onOpenChange={setCreateOpen} branches={branchesQuery.data ?? []} />
      <ResetPasswordDialog
        open={resetting !== null}
        onOpenChange={(open) => !open && setResetting(null)}
        admin={resetting}
      />
    </div>
  )
}
