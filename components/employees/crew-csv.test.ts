import { describe, expect, it } from "vitest"

import { buildCrewCsv } from "@/components/employees/crew-csv"
import { CREW_COLUMNS, visibleColumns, type ColumnGroupId } from "@/components/employees/crew-columns"
import { groupByNationality } from "@/components/employees/crew-register"
import { ANKATHI, JINGGA, held, makeEmployee } from "@/src/test/fixtures/employees"

const parse = (csv: string) => csv.split("\r\n")

describe("buildCrewCsv", () => {
  it("writes No, Name, Nationality, then every visible column header", () => {
    const [header] = parse(buildCrewCsv([], CREW_COLUMNS))
    expect(header.startsWith("No,Name,Nationality,Handphone,Email,Date of Application,DOB,FIN No")).toBe(true)
    expect(header.endsWith("Lifting Sup.,HSE Leadership,Other courses")).toBe(true)
  })

  it("exports ISO dates, ticks and the running number", () => {
    const csv = buildCrewCsv(groupByNationality([ANKATHI]), CREW_COLUMNS)
    const row = parse(csv)[1].split(",")
    expect(row.slice(0, 3)).toEqual(["1", "ANKATHI THIRUPATHI", "INDIAN"])
    expect(row).toContain(ANKATHI.work_permit_expiry)
    expect(row.filter((cell) => cell === "✓")).toHaveLength(3)
  })

  it("only includes the visible column groups", () => {
    const groups = new Set<ColumnGroupId>(["workPass"])
    const csv = buildCrewCsv(groupByNationality([JINGGA]), visibleColumns(groups))
    expect(parse(csv)[0]).toBe("No,Name,Nationality,FIN No,WP No,WP Issue,WP Exp")
    expect(parse(csv)[1]).toBe("1,JINGGA BIN EYAI,MALAYSIAN,F7801867N,4 00070733,,")
  })

  it("lists courses outside the standard list by name", () => {
    const worker = makeEmployee({
      trainings: [held("WAH"), held("Confined Space"), held("Forklift")],
    })
    const training = visibleColumns(new Set<ColumnGroupId>(["training"]))
    const row = parse(buildCrewCsv(groupByNationality([worker]), training))[1]
    expect(row.endsWith(",Confined Space; Forklift")).toBe(true)
  })

  it("quotes commas and quotes", () => {
    const worker = makeEmployee({ full_name: 'Tan, "Ah" Kow', nationality: "CHINESE" })
    const row = parse(buildCrewCsv(groupByNationality([worker]), []))[1]
    expect(row).toBe('1,"Tan, ""Ah"" Kow",CHINESE')
  })

  it("defuses spreadsheet formulas but keeps phone numbers intact", () => {
    const worker = makeEmployee({ full_name: "=cmd()", handphone: "+65 9644 5372" })
    const handphone = visibleColumns(new Set<ColumnGroupId>(["identity"]))
    const row = parse(buildCrewCsv(groupByNationality([worker]), handphone))[1]
    expect(row.startsWith("1,'=cmd(),UNSPECIFIED,+65 9644 5372")).toBe(true)
  })
})
