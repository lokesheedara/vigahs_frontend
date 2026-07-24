"use client"

import * as React from "react"
import { AlertCircle, RefreshCw, Upload } from "lucide-react"
import { toast } from "sonner"

import { Button } from "@/components/ui/button"
import { DeleteInvoiceDialog } from "@/components/invoices/delete-invoice-dialog"
import { InvoiceFilters, type InvoiceFiltersValue } from "@/components/invoices/invoice-filters"
import { InvoicePagination } from "@/components/invoices/invoice-pagination"
import { InvoiceTable } from "@/components/invoices/invoice-table"
import { UploadInvoiceDialog } from "@/components/invoices/upload-invoice-dialog"
import { useBranches } from "@/src/hooks/use-branches"
import { useCurrentUser } from "@/src/hooks/use-current-user"
import { useDeleteInvoice } from "@/src/hooks/use-delete-invoice"
import { useDownloadInvoice } from "@/src/hooks/use-download-invoice"
import { useInvoices } from "@/src/hooks/use-invoices"
import { getApiErrorMessage } from "@/src/lib/api/errors"
import { isRootAdmin } from "@/src/lib/auth/roles"
import type { Invoice, InvoiceListParams } from "@/src/types/invoice"

const DEFAULT_PAGE_SIZE = 20

const emptyFilters: InvoiceFiltersValue = {
  dateFrom: "",
  dateTo: "",
  branchId: undefined,
}

export function InvoiceManager() {
  const { data: user } = useCurrentUser()
  const isRoot = isRootAdmin(user)

  // Only ROOT_ADMIN needs branches (for the filter + upload selector).
  const { data: branches = [], isLoading: branchesLoading } = useBranches(isRoot)

  const [filters, setFilters] = React.useState<InvoiceFiltersValue>(emptyFilters)
  const [page, setPage] = React.useState(1)
  const [pageSize, setPageSize] = React.useState(DEFAULT_PAGE_SIZE)
  const [uploadOpen, setUploadOpen] = React.useState(false)
  const [deleteTarget, setDeleteTarget] = React.useState<Invoice | null>(null)

  const listParams: InvoiceListParams = {
    date_from: filters.dateFrom || undefined,
    date_to: filters.dateTo || undefined,
    // The server ignores/forces branch_id for branch admins, but we only ever
    // set it for root anyway.
    branch_id: isRoot ? filters.branchId : undefined,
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
  const pages = data?.pages ?? 0
  const currentPage = data?.page ?? page
  const currentPageSize = data?.page_size ?? pageSize
  const invoices = data?.items ?? []

  // Initial load (no cached page yet).
  const isInitialLoading = invoicesQuery.isLoading
  const isError = invoicesQuery.isError && !data

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <InvoiceFilters
          value={filters}
          onChange={handleFiltersChange}
          showBranchFilter={isRoot}
          branches={branches}
          branchesLoading={branchesLoading}
        />
        <Button onClick={() => setUploadOpen(true)}>
          <Upload />
          Upload invoice
        </Button>
      </div>

      {isError ? (
        <div
          className="flex flex-col items-center gap-3 rounded-xl border border-dashed py-16 text-center"
          role="alert"
        >
          <AlertCircle className="size-6 text-destructive" />
          <div>
            <p className="text-sm font-medium">Couldn&rsquo;t load invoices</p>
            <p className="mt-1 text-sm text-muted-foreground">
              {getApiErrorMessage(invoicesQuery.error)}
            </p>
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={() => invoicesQuery.refetch()}
          >
            <RefreshCw />
            Try again
          </Button>
        </div>
      ) : (
        <>
          <InvoiceTable
            invoices={invoices}
            isLoading={isInitialLoading}
            downloadingId={download.pendingId}
            onDownload={(invoice) => download.download(invoice.id)}
            onDelete={(invoice) => setDeleteTarget(invoice)}
          />

          <InvoicePagination
            page={currentPage}
            pages={pages}
            total={total}
            pageSize={currentPageSize}
            onPageChange={setPage}
            onPageSizeChange={handlePageSizeChange}
            disabled={isInitialLoading}
          />
        </>
      )}

      <UploadInvoiceDialog
        open={uploadOpen}
        onOpenChange={setUploadOpen}
        showBranchSelector={isRoot}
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
