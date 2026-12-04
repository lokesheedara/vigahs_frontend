import { describe, expect, it } from "vitest"

import {
  computeCrewFigures,
  filterCrew,
  groupByNationality,
  nationalityOf,
  nationalityOptions,
  NO_CREW_FILTERS,
  UNSPECIFIED_NATIONALITY,
} from "@/components/employees/crew-register"
import {
  ANANDHAN,
  ANKATHI,
  CREW,
  JINGGA,
  makeEmployee,
  ROJAN,
} from "@/src/test/fixtures/employees"

const TODAY = new Date()

describe("nationalityOf", () => {
  it("normalises case and whitespace", () => {
    expect(nationalityOf(makeEmployee({ nationality: "  indian " }))).toBe("INDIAN")
  })

  it("falls back to a shared bucket", () => {
    expect(nationalityOf(makeEmployee({ nationality: null }))).toBe(UNSPECIFIED_NATIONALITY)
    expect(nationalityOf(makeEmployee({ nationality: "  " }))).toBe(UNSPECIFIED_NATIONALITY)
  })
})

describe("groupByNationality", () => {
  it("groups under normalised nationalities, alphabetically", () => {
    const groups = groupByNationality(CREW)
    expect(groups.map((group) => group.nationality)).toEqual(["BANGLADESHI", "INDIAN", "MALAYSIAN"])
    expect(groups[1].rows.map((row) => row.employee.id)).toEqual([ANKATHI.id, ANANDHAN.id])
  })

  it("numbers workers continuously across groups", () => {
    const numbers = groupByNationality(CREW).flatMap((group) => group.rows.map((row) => row.no))
    expect(numbers).toEqual([1, 2, 3, 4])
  })

  it("puts unspecified last", () => {
    const groups = groupByNationality([makeEmployee({ id: "x" }), JINGGA])
    expect(groups.map((group) => group.nationality)).toEqual(["MALAYSIAN", UNSPECIFIED_NATIONALITY])
  })

  it("returns no groups for an empty register", () => {
    expect(groupByNationality([])).toEqual([])
  })
})

describe("nationalityOptions", () => {
  it("lists each nationality once", () => {
    expect(nationalityOptions(CREW)).toEqual(["BANGLADESHI", "INDIAN", "MALAYSIAN"])
  })
})

describe("filterCrew", () => {
  it("returns everyone without filters", () => {
    expect(filterCrew(CREW, NO_CREW_FILTERS, TODAY)).toHaveLength(4)
  })

  it.each([
    ["name", "kasinathan", ANANDHAN.id],
    ["FIN no", "f7801867n", JINGGA.id],
    ["work permit no", "00070733", JINGGA.id],
    ["passport no", "k3529", JINGGA.id],
  ])("searches by %s", (_label, search, expectedId) => {
    const result = filterCrew(CREW, { ...NO_CREW_FILTERS, search }, TODAY)
    expect(result.map((employee) => employee.id)).toEqual([expectedId])
  })

  it("filters by nationality", () => {
    const result = filterCrew(CREW, { ...NO_CREW_FILTERS, nationality: "INDIAN" }, TODAY)
    expect(result.map((employee) => employee.id)).toEqual([ANKATHI.id, ANANDHAN.id])
  })

  it("keeps only workers with an expired or soon-expiring document", () => {
    const result = filterCrew(CREW, { ...NO_CREW_FILTERS, expiringOnly: true }, TODAY)
    expect(result).toEqual([ANKATHI])
  })

  it("ignores alerts on inactive workers", () => {
    const left = { ...ANKATHI, is_active: false }
    expect(filterCrew([left], { ...NO_CREW_FILTERS, expiringOnly: true }, TODAY)).toEqual([])
  })

  it("combines filters", () => {
    const result = filterCrew(
      CREW,
      { search: "rojan", nationality: "INDIAN", expiringOnly: false },
      TODAY,
    )
    expect(result).toEqual([])
    expect(filterCrew(CREW, { ...NO_CREW_FILTERS, search: "rojan" }, TODAY)).toEqual([ROJAN])
  })
})

describe("computeCrewFigures", () => {
  it("counts headcount, nationalities and expiry states", () => {
    expect(computeCrewFigures(CREW, TODAY)).toEqual({
      headcount: 4,
      inactive: 0,
      nationalities: 3,
      expiringSoon: 1,
      expired: 1,
    })
  })

  it("leaves inactive workers out of headcount and alerts", () => {
    const figures = computeCrewFigures([JINGGA, { ...ANKATHI, is_active: false }], TODAY)
    expect(figures).toMatchObject({ headcount: 1, inactive: 1, expiringSoon: 0, expired: 0 })
  })
})
