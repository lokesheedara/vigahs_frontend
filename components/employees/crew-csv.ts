import {
  exportValue,
  type CrewColumn,
} from "@/components/employees/crew-columns"
import type { CrewGroup } from "@/components/employees/crew-register"

const LEADING_HEADERS = ["No", "Name", "Nationality"] as const

/** Cells a spreadsheet would run as a formula get a leading apostrophe. */
const FORMULA_START = /^([=@\t\r]|[+-]\D)/

function escapeCell(value: string): string {
  const safe = FORMULA_START.test(value) ? `'${value}` : value
  return /[",\n\r]/.test(safe) ? `"${safe.replaceAll('"', '""')}"` : safe
}

function toLine(cells: readonly string[]): string {
  return cells.map(escapeCell).join(",")
}

/**
 * CSV of the current view: No, Name, Nationality (kept as a column since the
 * grouping rows are lost), then the visible register columns. Dates are ISO so
 * spreadsheets parse them; trainings are ticks like the client's sheet.
 */
export function buildCrewCsv(groups: readonly CrewGroup[], columns: readonly CrewColumn[]): string {
  const header = toLine([...LEADING_HEADERS, ...columns.map((column) => column.header)])
  const lines = groups.flatMap((group) =>
    group.rows.map(({ no, employee }) =>
      toLine([
        String(no),
        employee.full_name,
        group.nationality,
        ...columns.map((column) => exportValue(column, employee)),
      ]),
    ),
  )
  return [header, ...lines].join("\r\n")
}

/** Trigger a browser download. A BOM makes Excel read the file as UTF-8 (the ticks). */
export function downloadCsv(filename: string, csv: string): void {
  const blob = new Blob(["﻿", csv], { type: "text/csv;charset=utf-8" })
  const url = URL.createObjectURL(blob)
  const link = document.createElement("a")
  link.href = url
  link.download = filename
  link.click()
  URL.revokeObjectURL(url)
}
