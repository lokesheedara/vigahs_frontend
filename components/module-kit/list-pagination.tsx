"use client"

import { ChevronLeft, ChevronRight } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Select } from "@/components/ui/select"

/** The API caps `page_size` at 100. */
const PAGE_SIZE_ITEMS = [10, 20, 50, 100].map((size) => ({
  value: String(size),
  label: String(size),
}))

const STRONG = "font-medium text-foreground"

interface ListPaginationProps {
  page: number
  pages: number
  total: number
  pageSize: number
  onPageChange: (page: number) => void
  onPageSizeChange: (pageSize: number) => void
  /** Shown instead of the range when the list is empty, e.g. "No vehicles". */
  emptyLabel: string
  disabled?: boolean
}

/**
 * Pager driven by a paginated list envelope (total / pages / page /
 * page_size), shared by every paginated module list.
 */
export function ListPagination({
  page,
  pages,
  total,
  pageSize,
  onPageChange,
  onPageSizeChange,
  emptyLabel,
  disabled,
}: ListPaginationProps) {
  const firstRow = total === 0 ? 0 : (page - 1) * pageSize + 1
  const lastRow = Math.min(page * pageSize, total)

  return (
    <div className="flex flex-col-reverse items-center justify-between gap-3 sm:flex-row">
      <p className="text-sm text-muted-foreground" aria-live="polite">
        {total === 0 ? (
          emptyLabel
        ) : (
          <>
            Showing <span className={STRONG}>{firstRow}</span>–<span className={STRONG}>{lastRow}</span>{" "}
            of <span className={STRONG}>{total}</span>
          </>
        )}
      </p>

      <div className="flex items-center gap-4">
        <div className="flex items-center gap-2">
          <span className="text-sm text-muted-foreground">Rows per page</span>
          <Select
            aria-label="Rows per page"
            className="w-20"
            items={PAGE_SIZE_ITEMS}
            value={String(pageSize)}
            onValueChange={(next) => onPageSizeChange(Number(next))}
            disabled={disabled}
          />
        </div>

        <div className="flex items-center gap-2">
          <span className="text-sm text-muted-foreground">
            Page {pages === 0 ? 0 : page} of {pages}
          </span>
          <div className="flex items-center gap-1">
            <Button
              variant="outline"
              size="icon-sm"
              aria-label="Previous page"
              disabled={disabled || page <= 1}
              onClick={() => onPageChange(page - 1)}
            >
              <ChevronLeft />
            </Button>
            <Button
              variant="outline"
              size="icon-sm"
              aria-label="Next page"
              disabled={disabled || page >= pages}
              onClick={() => onPageChange(page + 1)}
            >
              <ChevronRight />
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
}
