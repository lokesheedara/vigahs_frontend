import { describe, expect, it } from "vitest"

import {
  emptyEmployeeFormValues,
  employeeFormSchema,
  employeeToFormValues,
  toProfilePayload,
} from "@/components/employees/employee-form-schema"
import { ANKATHI, held, makeEmployee } from "@/src/test/fixtures/employees"

const valid = { ...emptyEmployeeFormValues("branch-1"), full_name: "Jingga" }

describe("employeeFormSchema", () => {
  it("only needs a name and a branch", () => {
    expect(employeeFormSchema.safeParse(valid).success).toBe(true)
  })

  it("requires a name", () => {
    const result = employeeFormSchema.safeParse({ ...valid, full_name: "  " })
    expect(result.error?.issues[0].message).toBe("Full name is required")
  })

  it("accepts a blank email but rejects a malformed one", () => {
    expect(employeeFormSchema.safeParse({ ...valid, email: "" }).success).toBe(true)
    expect(employeeFormSchema.safeParse({ ...valid, email: "nope" }).success).toBe(false)
  })

  it("rejects a malformed date and an overlong FIN", () => {
    expect(employeeFormSchema.safeParse({ ...valid, passport_expiry: "28/05/2027" }).success).toBe(false)
    expect(employeeFormSchema.safeParse({ ...valid, fin_no: "x".repeat(33) }).success).toBe(false)
  })

  it("rejects a bare course code instead of a training record", () => {
    expect(employeeFormSchema.safeParse({ ...valid, trainings: ["WAH"] }).success).toBe(false)
  })
})

describe("form <-> employee mapping", () => {
  it("round-trips a stored employee", () => {
    const values = employeeToFormValues(ANKATHI)
    expect(values.work_permit_expiry).toBe(ANKATHI.work_permit_expiry)
    expect(values.email).toBe("")
    expect(values.trainings.map((training) => training.course)).toEqual(["WAH", "PGD", "HSE_LEADERSHIP"])
    expect(values.trainings[0]).toEqual({ course: "WAH", card_no: "", issue_date: "", expiry_date: "" })
  })

  it("turns blanks into null and upper-cases nationality", () => {
    const payload = toProfilePayload({
      ...emptyEmployeeFormValues(),
      email: "  ",
      nationality: " indian ",
      fin_no: " G123 ",
    })
    expect(payload).toMatchObject({ email: null, nationality: "INDIAN", fin_no: "G123", handphone: null })
    expect(payload.trainings).toEqual([])
  })

  it("round-trips training records, blank card details becoming null", () => {
    const values = employeeToFormValues(
      makeEmployee({
        trainings: [
          held("WAH"),
          { course: "Confined Space", card_no: "CS-1", issue_date: "2026-01-02", expiry_date: "2028-01-02" },
        ],
      }),
    )
    expect(toProfilePayload(values).trainings).toEqual([
      held("WAH"),
      { course: "Confined Space", card_no: "CS-1", issue_date: "2026-01-02", expiry_date: "2028-01-02" },
    ])
  })

  it("requires a name for an added course and a valid rate", () => {
    const blankCourse = { course: " ", card_no: "", issue_date: "", expiry_date: "" }
    expect(
      employeeFormSchema.safeParse({ ...valid, trainings: [blankCourse] }).success,
    ).toBe(false)
    expect(employeeFormSchema.safeParse({ ...valid, hourly_rate: "12.345" }).success).toBe(false)
    expect(employeeFormSchema.safeParse({ ...valid, daily_rate: "100.5" }).success).toBe(true)
  })
})
