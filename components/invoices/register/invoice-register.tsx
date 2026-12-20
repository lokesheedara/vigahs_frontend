"use client"

import * as React from "react"
import {
  DownloadIcon,
  FileStackIcon,
  HandCoinsIcon,
  PlusIcon,
  ReceiptIcon,
  ReceiptTextIcon,
  SearchIcon,
} from "lucide-react"
import { toast } from "sonner"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { ErrorState } from "@/components/shared/data-states"
import { GlassPanel } from "@/components/shared/glass-panel"
import { KpiRow, type Kpi } from "@/components/module-kit/kpi-row"
import { ListCount, ListPanel, ListToolbar } from "@/components/module-kit/list-panel"
import {
  AttachDocumentDialog,
  type AttachTarget,
} from "@/components/invoices/register/attach-document-dialog"
import { DeleteEntryDialog } from "@/components/invoices/register/delete-entry-dialog"
import type { AttachMode } from "@/components/invoices/register/document-cell"
import { EntryFormDialog } from "@/components/invoices/register/entry-form-dialog"
import { MonthlyChart } from "@/components/invoices/register/monthly-chart"
import { RegisterTable } from "@/components/invoices/register/register-table"
import { YearSwitcher } from "@/components/invoices/register/year-switcher"
import { useBranchScope } from "@/src/hooks/use-branch-scope"
import { useBranches } from "@/src/hooks/use-branches"
import { useDebouncedValue } from "@/src/hooks/use-debounced-value"
import { useDownloadInvoice } from "@/src/hooks/use-download-invoice"
import {
  useDeleteInvoiceEntry,
  useInvoiceMonthlyTotals,
  useInvoiceRegister,
  useUnlinkInvoiceDocument,
} from "@/src/hooks/use-invoice-entries"
import { getApiErrorMessage } from "@/src/lib/api/errors"
import { useCurrency } from "@/src/hooks/use-currency"
import { formatMoney } from "@/src/lib/format"
import { buildRegisterCsv, registerCsvFilename } from "@/src/lib/invoice-register/csv"
import { buildYearOptions } from "@/src/lib/invoice-register/years"
import { saveBlobToDisk } from "@/src/lib/invoices/download"
import type { InvoiceEntry, InvoiceRegister as RegisterData } from "@/src/types/invoice-entry"

interface InvoiceRegisterProps {
  year: number
  onYearChange: (year: number) => void
}

/** Create (no entry) or edit; `key` remounts the dialog per opening. */
interface FormTarget {
  key: number
  entry?: InvoiceEntry
}

function registerKpis(
  data: RegisterData | undefined,
  isFiltered: boolean,
  currency: string | null,
): Kpi[] {
  const totals = data?.totals
  // `null` until the register arrives, so the cards show a skeleton.
  const money = (value: string | undefined) => (value === undefined ? null : formatMoney(value, currency))
  return [
    {
      label: "Invoiced",
      icon: ReceiptTextIcon,
      value: money(totals?.amount),
      caption: isFiltered ? "Matching your search" : undefined,
      tone: "accent",
      size: "md",
    },
    { label: "Credit notes", icon: ReceiptIcon, value: money(totals?.credit_note), tone: "caution", size: "md" },
    { label: "After settlement", icon: HandCoinsIcon, value: money(totals?.settlement), size: "md" },
    { label: "Invoices", icon: FileStackIcon, value: totals?.count ?? null, size: "md" },
  ]
}

/** Lookup of branch id -> name for the Branch column and CSV. */
function useBranchNames(enabled: boolean) {
  const { data: branches = [] } = useBranches(enabled)
  const branchName = React.useMemo(() => {
    const byId = new Map(branches.map((branch) => [branch.id, branch.name]))
    return (id: string) => byId.get(id)
  }, [branches])
  return { branches, branchName }
}

/**
 * The invoice register: one year at a time, with the year's figures, a
 * 12-month chart and the ledger table ending in a "Total {year}" row.
 */
export function InvoiceRegister({ year, onYearChange }: InvoiceRegisterProps) {
  const { isRoot, branchId } = useBranchScope()
  const { scopeCurrency } = useCurrency()
  // Root admin on the company-wide view sees every branch side by side.
  const companyView = isRoot && branchId === undefined
  // A branch admin is scoped server-side, so only a root admin sends branch_id.
  const requestBranchId = isRoot ? branchId : undefined
  const { branches, branchName } = useBranchNames(isRoot)

  const [search, setSearch] = React.useState("")
  const debouncedSearch = useDebouncedValue(search.trim())
  // The target outlives `formOpen` so the dialog keeps its copy while closing.
  const [formTarget, setFormTarget] = React.useState<FormTarget>({ key: 0 })
  const [formOpen, setFormOpen] = React.useState(false)
  const formKey = React.useRef(0)
  const [deleteTarget, setDeleteTarget] = React.useState<InvoiceEntry | null>(null)
  const [attachTarget, setAttachTarget] = React.useState<AttachTarget | null>(null)

  const register = useInvoiceRegister({
    year,
    branch_id: requestBranchId,
    search: debouncedSearch || undefined,
  })
  const monthly = useInvoiceMonthlyTotals({ year, branch_id: requestBranchId })
  const data = register.data
  const entries = data?.items ?? []
  const isFiltered = debouncedSearch.length > 0
  const yearOptions = buildYearOptions(data?.years ?? [], year)

  const download = useDownloadInvoice({
    onError: (error) => toast.error(getApiErrorMessage(error, "Could not download the file.")),
  })
  const unlink = useUnlinkInvoiceDocument({
    onSuccess: (entry) => toast.success(`Document unlinked from invoice ${entry.invoice_no}`),
    onError: (error) => toast.error(getApiErrorMessage(error, "Could not unlink the document.")),
  })
  const deleteEntry = useDeleteInvoiceEntry({
    onSuccess: () => {
      toast.success("Invoice removed from the register")
      setDeleteTarget(null)
    },
    onError: (error) => {
      toast.error(getApiErrorMessage(error, "Could not delete the invoice."))
      setDeleteTarget(null)
    },
  })

  const openForm = (entry?: InvoiceEntry) => {
    formKey.current += 1
    setFormTarget({ key: formKey.current, entry })
    setFormOpen(true)
  }

  const exportCsv = () => {
    if (!data) return
    const csv = buildRegisterCsv(data.items, data.totals, {
      year,
      branchName: companyView ? branchName : undefined,
    })
    saveBlobToDisk({
      blob: new Blob([csv], { type: "text/csv;charset=utf-8" }),
      filename: registerCsvFilename(year),
    })
  }

  return (
    <div className="flex flex-col gap-6">
      <ListToolbar
        actions={
          <>
            <Button variant="outline" onClick={exportCsv} disabled={!data || entries.length === 0}>
              <DownloadIcon />
              Export CSV
            </Button>
            <Button onClick={() => openForm()}>
              <PlusIcon />
              New entry
            </Button>
          </>
        }
      >
        <YearSwitcher years={yearOptions} value={year} onChange={onYearChange} />
      </ListToolbar>

      <KpiRow label={`Register figures ${year}`} items={registerKpis(data, isFiltered, scopeCurrency)} />

      <GlassPanel title={`Invoiced by month · ${year}`}>
        <MonthlyChart months={monthly.data} isLoading={monthly.isLoading} year={year} />
      </GlassPanel>

      <ListPanel
        label={`Register ${year}`}
        toolbar={
          <ListToolbar
            actions={
              data && <ListCount value={data.totals.count} singular="invoice" plural="invoices" />
            }
          >
            <h2 className="mr-2 text-[0.9375rem] font-medium">Register {year}</h2>
            <div className="relative">
              <SearchIcon
                aria-hidden
                className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground"
              />
              <Input
                type="search"
                aria-label="Search by invoice number or vessel"
                placeholder="Inv no or vessel…"
                className="w-64 pl-10"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
              />
            </div>
          </ListToolbar>
        }
      >
        {register.isError && !data ? (
          <ErrorState error={register.error} onRetry={() => register.refetch()} />
        ) : (
          <RegisterTable
            year={year}
            entries={entries}
            totals={data?.totals}
            isLoading={register.isLoading}
            showBranch={companyView}
            branchName={branchName}
            isFiltered={isFiltered}
            downloadingId={download.pendingId}
            onDownload={(entry) => entry.document && download.download(entry.document.id)}
            onUnlink={(entry) => unlink.mutate(entry.id)}
            onAttach={(entry, mode: AttachMode) => setAttachTarget({ entry, mode })}
            onEdit={(entry) => openForm(entry)}
            onDelete={setDeleteTarget}
          />
        )}
      </ListPanel>

      <EntryFormDialog
        key={formTarget.key}
        open={formOpen}
        onOpenChange={setFormOpen}
        entry={formTarget.entry}
        year={year}
        lockedBranchId={requestBranchId}
        showBranchSelector={companyView}
        branches={branches}
      />

      <AttachDocumentDialog
        target={attachTarget}
        onOpenChange={(open) => {
          if (!open) setAttachTarget(null)
        }}
        isRoot={isRoot}
      />

      <DeleteEntryDialog
        entry={deleteTarget}
        onOpenChange={(open) => {
          if (!open) setDeleteTarget(null)
        }}
        onConfirm={() => {
          if (deleteTarget) deleteEntry.mutate(deleteTarget.id)
        }}
        isDeleting={deleteEntry.isPending}
      />
    </div>
  )
}
