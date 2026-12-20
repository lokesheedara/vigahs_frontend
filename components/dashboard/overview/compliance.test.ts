import { describe, expect, it } from "vitest"

import type { InventoryItem } from "@/src/types/inventory"
import type { Vehicle } from "@/src/types/vehicle"
import {
  addMonths,
  daysBetween,
  describeInspection,
  formatDay,
  inspectionStatus,
  summariseFleet,
  summariseStock,
} from "./compliance"

const TODAY = "2026-10-28"

function vehicle(id: string, last: string | null): Vehicle {
  return {
    id,
    branch_id: "b1",
    vehicle_type_id: "t1",
    registration_number: id.toUpperCase(),
    make: null,
    model: null,
    purchase_date: null,
    monthly_installment: null,
    loan_remaining: null,
    last_inspection_date: last,
    iu_label_no: null,
    road_tax_expiry: null,
    insurer: null,
    insurance_policy_no: null,
    insurance_expiry: null,
    season_parking: false,
    season_parking_location: null,
    season_parking_start: null,
    season_parking_end: null,
    notes: null,
    is_active: true,
    created_at: "2026-01-01T00:00:00Z",
    updated_at: "2026-01-01T00:00:00Z",
  }
}

function item(id: string, quantity: number, last: string | null = null): InventoryItem {
  return {
    id,
    branch_id: "b1",
    inventory_type_id: "t1",
    item_code: id.toUpperCase(),
    name: id,
    make: null,
    model: null,
    quantity,
    unit: null,
    purchase_date: null,
    emi_per_month: null,
    emis_remaining: null,
    last_inspection_date: last,
    notes: null,
    is_active: true,
    created_at: "2026-01-01T00:00:00Z",
    updated_at: "2026-01-01T00:00:00Z",
  }
}

describe("date helpers", () => {
  it("counts days and adds months without timezone drift", () => {
    expect(daysBetween("2026-10-28", "2026-11-02")).toBe(5)
    expect(daysBetween("2026-10-28", "2026-10-20")).toBe(-8)
    expect(addMonths("2025-10-28", 12)).toBe("2026-10-28")
    expect(addMonths("2024-02-29", 12)).toBe("2025-02-28")
    expect(formatDay("2026-09-14")).toBe("14 Sep 2026")
    expect(formatDay(null)).toBe("—")
  })
})

describe("inspectionStatus", () => {
  it("classifies against a yearly interval", () => {
    expect(inspectionStatus(null, TODAY).state).toBe("unrecorded")
    expect(inspectionStatus("2025-10-01", TODAY)).toMatchObject({ state: "overdue", daysUntil: -27 })
    expect(inspectionStatus("2025-11-10", TODAY)).toMatchObject({ state: "due-soon", daysUntil: 13 })
    expect(inspectionStatus("2026-06-01", TODAY).state).toBe("current")
  })

  it("describes the status in words", () => {
    expect(describeInspection(inspectionStatus("2025-10-27", TODAY))).toBe("1 day overdue")
    expect(describeInspection(inspectionStatus("2025-10-28", TODAY))).toBe("Due today")
    expect(describeInspection(inspectionStatus(null, TODAY))).toBe("No inspection on record")
  })
})

describe("summariseFleet", () => {
  it("counts every state and lists the urgent ones first", () => {
    const { counts, attention } = summariseFleet(
      [vehicle("ok", "2026-06-01"), vehicle("none", null), vehicle("soon", "2025-11-10"), vehicle("late", "2025-09-01")],
      TODAY
    )
    expect(counts).toEqual({ overdue: 1, "due-soon": 1, unrecorded: 1, current: 1 })
    expect(attention.map((w) => w.vehicle.id)).toEqual(["late", "soon", "none"])
  })
})

describe("summariseStock", () => {
  it("flags empty, low and overdue lines once each, most urgent first", () => {
    const { counts, attention } = summariseStock(
      [item("plenty", 20), item("low", 2), item("empty", 0), item("old-sling", 10, "2025-01-01"), item("never", 5)],
      TODAY
    )
    expect(counts).toEqual({ out: 1, inspection: 1, low: 1 })
    expect(attention.map((w) => [w.item.id, w.issue])).toEqual([
      ["empty", "out"],
      ["old-sling", "inspection"],
      ["low", "low"],
    ])
  })
})
