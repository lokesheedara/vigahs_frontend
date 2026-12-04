import { describe, expect, it } from "vitest"

import {
  describeExpiry,
  daysUntil,
  EXPIRY_WARNING_DAYS,
  formatRegisterDate,
  getExpiryStatus,
  needsAttention,
  parseISODate,
} from "@/components/employees/expiry"

const TODAY = new Date(2026, 9, 31, 15, 45) // 31 Oct 2026, mid-afternoon

/** ISO date `offset` days after TODAY. */
function isoOffset(offset: number): string {
  const d = new Date(2026, 9, 31 + offset)
  const pad = (n: number) => String(n).padStart(2, "0")
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}

describe("parseISODate", () => {
  it("parses a date-only string as a local calendar date", () => {
    const date = parseISODate("2027-05-28")
    expect([date?.getFullYear(), date?.getMonth(), date?.getDate()]).toEqual([2027, 4, 28])
  })

  it("accepts a datetime by reading its date part", () => {
    expect(parseISODate("2027-05-28T10:00:00Z")?.getDate()).toBe(28)
  })

  it.each([null, undefined, "", "NIL", "28/05/2027"])("rejects %s", (value) => {
    expect(parseISODate(value)).toBeNull()
  })
})

describe("daysUntil", () => {
  it("ignores the time of day", () => {
    expect(daysUntil("2026-10-31", TODAY)).toBe(0)
    expect(daysUntil("2026-11-01", TODAY)).toBe(1)
    expect(daysUntil("2026-10-30", TODAY)).toBe(-1)
  })

  it("counts whole calendar days across a year", () => {
    expect(daysUntil("2027-10-31", TODAY)).toBe(365)
  })

  it("is null without a valid date", () => {
    expect(daysUntil(null, TODAY)).toBeNull()
  })
})

describe("getExpiryStatus", () => {
  it("is null when there is no date", () => {
    expect(getExpiryStatus(null, TODAY)).toBeNull()
    expect(getExpiryStatus("", TODAY)).toBeNull()
  })

  it("marks past dates as expired", () => {
    expect(getExpiryStatus("2026-10-30", TODAY)).toEqual({ level: "expired", days: -1 })
  })

  it("treats today as still valid but expiring soon", () => {
    expect(getExpiryStatus("2026-10-31", TODAY)?.level).toBe("soon")
  })

  it("flags the whole warning window, inclusive of the threshold day", () => {
    expect(getExpiryStatus(isoOffset(EXPIRY_WARNING_DAYS), TODAY)).toEqual({
      level: "soon",
      days: EXPIRY_WARNING_DAYS,
    })
  })

  it("is ok one day beyond the threshold", () => {
    expect(getExpiryStatus(isoOffset(EXPIRY_WARNING_DAYS + 1), TODAY)?.level).toBe("ok")
  })
})

describe("describeExpiry", () => {
  it.each([
    [23, "Expires in 23 days"],
    [1, "Expires tomorrow"],
    [0, "Expires today"],
    [-1, "Expired yesterday"],
    [-12, "Expired 12 days ago"],
  ])("describes %i days as %s", (days, text) => {
    expect(describeExpiry({ level: "ok", days })).toBe(text)
  })
})

describe("needsAttention", () => {
  it("is true for soon and expired only", () => {
    expect(needsAttention(null)).toBe(false)
    expect(needsAttention({ level: "ok", days: 200 })).toBe(false)
    expect(needsAttention({ level: "soon", days: 5 })).toBe(true)
    expect(needsAttention({ level: "expired", days: -5 })).toBe(true)
  })
})

describe("formatRegisterDate", () => {
  it("formats like the register sheet", () => {
    expect(formatRegisterDate("2027-05-28")).toBe("28 May 2027")
  })

  it("shows a dash for empty values", () => {
    expect(formatRegisterDate(null)).toBe("—")
  })
})
