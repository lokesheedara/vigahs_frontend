import { FileSpreadsheet, FileText } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import type { InvoiceFileType } from "@/src/types/invoice"

/**
 * Colored badge indicating whether an invoice file is a PDF or an Excel sheet.
 */
export function FileTypeBadge({ fileType }: { fileType: InvoiceFileType }) {
  if (fileType === "EXCEL") {
    return (
      <Badge variant="secondary">
        <FileSpreadsheet />
        Excel
      </Badge>
    )
  }

  return (
    <Badge variant="outline">
      <FileText />
      PDF
    </Badge>
  )
}
