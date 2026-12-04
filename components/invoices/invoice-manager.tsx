"use client"

import * as React from "react"
import { FileText, Upload } from "lucide-react"
import { toast } from "sonner"

import { Button } from "@/components/ui/button"
import { EmptyState, ErrorState, TableSkeleton } from "@/components/shared/data-states"
import { ListPagination } from "@/components/module-kit/list-pagination"
import { ListCount, ListPanel, ListToolbar } from "@/components/module-kit/list-panel"
import { DeleteInvoiceDialog } from "@/components/invoices/delete-invoice-dialog"
import {
  InvoiceFilters,
  InvoiceLinkFilter,
  NO_INVOICE_FILTERS,
  type InvoiceFiltersValue,
} from "@/components/invoices/invoice-filters"
import { INVOICE_COLUMNS, InvoiceTable } from "@/components/invoices/invoice-table"
import { UploadInvoiceDialog } from "@/components/invoices/upload-invoice-dialog"
import { useBranchScope } from "@/src/hooks/use-branch-scope"
import { useBranches } from "@/src/hooks/use-branches"
import { useCreateIntent } from "@/src/hooks/use-create-intent"
import { useDeleteInvoice } from "@/src/hooks/use-delete-invoice"
import { useDownloadInvoice } from "@/src/hooks/use-download-invoice"
import { useInvoices } from "@/src/hooks/use-invoices"
import { getApiErrorMessage } from "@/src/lib/api/errors"
import type { Invoice, InvoiceListParams } from "@/src/types/invoice"

const DEFAULT_PAGE_SIZE = 20

type InvoiceResultsProps = React.ComponentProps<typeof InvoiceTable> & { isLoading: boolean }

/** Loading, empty, or the files table. */
function InvoiceResults({ isLoading, ...table }: Readonly<InvoiceResultsProps>) {
  if (isLoading) return <TableSkeleton headers={INVOICE_COLUMNS} />
  if (table.invoices.length === 0) {
    return (
      <EmptyState
        icon={FileText}
        title="No invoices found"
        description="Try adjusting the filters, or upload a new invoice."
      />
    )
  }
  return <InvoiceTable {...table} />
}

/**
 * The Documents tab: uploaded invoice files with All / Not in register
 * segments, date and branch filters, and the upload / delete dialogs.
 */
export function InvoiceManager() {
  const { isRoot, branchId: scopeBranchId } = useBranchScope()
  // Root admin on the company-wide view picks branches; viewing as a branch
  // (or as a branch admin) the branch is fixed.
  const companyView = isRoot && scopeBranchId === undefined

  // Only ROOT_ADMIN needs branches (for the filter + upload selector).
  const { data: branches = [], isLoading: branchesLoading } = useBranches(isRoot)

  const [filters, setFilters] = React.useState<InvoiceFiltersValue>(NO_INVOICE_FILTERS)
  const [page, setPage] = React.useState(1)
  const [pageSize, setPageSize] = React.useState(DEFAULT_PAGE_SIZE)
  const [uploadOpen, setUploadOpen] = React.useState(false)
  const [deleteTarget, setDeleteTarget] = React.useState<Invoice | null>(null)
  useCreateIntent("invoice", () => setUploadOpen(true))

  const listParams: InvoiceListParams = {
    date_from: filters.dateFrom || undefined,
    date_to: filters.dateTo || undefined,
    // The server forces branch_id for branch admins, so only root sends it.
    branch_id: isRoot ? scopeBranchId ?? filters.branchId : undefined,
    unlinked: filters.unlinkedOnly ? true : undefined,
    page,
    page_size: pageSize,
  }

  const invoicesQuery = useInvoices(listParams)
  const data = invoicesQuery.data

  const download = useDownloadInvoice({
    onError: (error) => {
      toast.error(getApiErrorMessage(error, "Could not download the file."))
    },
  })

  const deleteInvoice = useDeleteInvoice({
    onSuccess: () => {
      toast.success("Invoice deleted")
      setDeleteTarget(null)
    },
    onError: (error) => {
      toast.error(getApiErrorMessage(error, "Could not delete the invoice."))
      setDeleteTarget(null)
    },
  })

  // Changing a filter or page size should return to the first page.
  const handleFiltersChange = (next: InvoiceFiltersValue) => {
    setFilters(next)
    setPage(1)
  }

  const handlePageSizeChange = (next: number) => {
    setPageSize(next)
    setPage(1)
  }

  const total = data?.total ?? 0

  // Initial load (no cached page yet).
  const isInitialLoading = invoicesQuery.isLoading
  const isError = invoicesQuery.isError && !data

  return (
    <div className="flex flex-col gap-6">
      <ListPanel
        label="Invoice files"
        toolbar={
          <div className="flex flex-col gap-3">
            <ListToolbar
              actions={
                <Button onClick={() => setUploadOpen(true)}>
                  <Upload />
                  Upload invoice
                </Button>
              }
            >
              <InvoiceLinkFilter value={filters} onChange={handleFiltersChange} />
            </ListToolbar>
            <InvoiceFilters
              value={filters}
              onChange={handleFiltersChange}
              showBranchFilter={companyView}
              branches={branches}
              branchesLoading={branchesLoading}
            />
          </div>
        }
        footer={
          !isError &&
          total > 0 && (
            <ListPagination
              page={data?.page ?? page}
              pages={data?.pages ?? 0}
              total={total}
              pageSize={data?.page_size ?? pageSize}
              onPageChange={setPage}
              onPageSizeChange={handlePageSizeChange}
              emptyLabel="No invoices"
              disabled={isInitialLoading}
            />
          )
        }
      >
        {isError ? (
          <ErrorState error={invoicesQuery.error} onRetry={() => invoicesQuery.refetch()} />
        ) : (
          <div className="flex flex-col gap-4">
            <ListCount value={isInitialLoading ? null : total} singular="invoice" plural="invoices" />
            <InvoiceResults
              invoices={data?.items ?? []}
              isLoading={isInitialLoading}
              downloadingId={download.pendingId}
              onDownload={(invoice) => download.download(invoice.id)}
              onDelete={setDeleteTarget}
            />
          </div>
        )}
      </ListPanel>

      <UploadInvoiceDialog
        open={uploadOpen}
        onOpenChange={setUploadOpen}
        showBranchSelector={companyView}
        fixedBranchId={isRoot ? scopeBranchId : undefined}
        branches={branches}
        branchesLoading={branchesLoading}
      />

      <DeleteInvoiceDialog
        invoice={deleteTarget}
        onOpenChange={(open) => {
          if (!open) setDeleteTarget(null)
        }}
        onConfirm={() => {
          if (deleteTarget) deleteInvoice.mutate(deleteTarget.id)
        }}
        isDeleting={deleteInvoice.isPending}
      />
    </div>
  )
}
