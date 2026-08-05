"use client"

import { ChevronLeft, ChevronRight } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Select } from "@/components/ui/select"

/** The API caps `page_size` at 100. */
const PAGE_SIZE_OPTIONS = [10, 20, 50, 100]

interface PettyCashPaginationProps {
  page: number
  pages: number
  total: number
  pageSize: number
  onPageChange: (page: number) => void
  onPageSizeChange: (pageSize: number) => void
  disabled?: boolean
}

/**
 * Pagination controls driven by the list envelope (total / pages / page /
 * page_size) returned by GET /petty-cash.
 */
export function PettyCashPagination({
  page,
  pages,
  total,
  pageSize,
  onPageChange,
  onPageSizeChange,
  disabled,
}: PettyCashPaginationProps) {
  const firstRow = total === 0 ? 0 : (page - 1) * pageSize + 1
  const lastRow = Math.min(page * pageSize, total)
  const canPrev = page > 1
  const canNext = page < pages

  return (
    <div className="flex flex-col-reverse items-center justify-between gap-3 sm:flex-row">
      <p className="text-sm text-muted-foreground" aria-live="polite">
        {total === 0 ? (
          "No petty cash entries"
        ) : (
          <>
            Showing <span className="font-medium text-foreground">{firstRow}</span>
            –<span className="font-medium text-foreground">{lastRow}</span> of{" "}
            <span className="font-medium text-foreground">{total}</span>
          </>
        )}
      </p>

      <div className="flex items-center gap-4">
        <div className="flex items-center gap-2">
          <span className="text-sm text-muted-foreground">Rows per page</span>
          <Select
            aria-label="Rows per page"
            className="w-20"
            items={PAGE_SIZE_OPTIONS.map((size) => ({
              value: String(size),
              label: String(size),
            }))}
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
              disabled={disabled || !canPrev}
              onClick={() => onPageChange(page - 1)}
            >
              <ChevronLeft />
            </Button>
            <Button
              variant="outline"
              size="icon-sm"
              aria-label="Next page"
              disabled={disabled || !canNext}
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
