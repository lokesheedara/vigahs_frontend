import { describe, expect, it } from 'vitest'

import { BRANCHES } from '@/src/test/fixtures/branches'
import { ITEM_FULL } from '@/src/test/fixtures/inventories'
import { VEHICLE_FULL } from '@/src/test/fixtures/vehicles'
import type { Branch, Employee } from '@/src/types/domain'
import { buildBranchBoard, describeBranchWatch } from './branch-board'

const TODAY = '2026-10-28'
const [HQ, DEPOT] = BRANCHES
const CLOSED: Branch = { ...HQ, id: 'branch-3', name: 'Aardvark Yard', is_active: false }

/** Only the fields the board reads; the full register record is irrelevant here. */
function employee(id: string, branchId: string, active = true): Employee {
  return { id, branch_id: branchId, is_active: active } as Employee
}

describe('buildBranchBoard', () => {
  it('leaves every figure unknown until its source has loaded', () => {
    const [row] = buildBranchBoard({ branches: [HQ] })
    expect(row).toEqual({ branch: HQ, staff: undefined, vehicles: undefined, cash: undefined, fleetDue: undefined, stockIssues: undefined })
  })

  it('rolls staff, fleet, float and the watch list up per branch', () => {
    const rows = buildBranchBoard({
      branches: [HQ, DEPOT],
      employees: [employee('a', HQ.id), employee('b', HQ.id), employee('c', HQ.id, false), employee('d', DEPOT.id)],
      vehicles: [
        { ...VEHICLE_FULL, id: 'v1', last_inspection_date: '2025-01-01' }, // overdue
        { ...VEHICLE_FULL, id: 'v2', last_inspection_date: '2026-06-01' }, // in date
      ],
      inventory: [{ ...ITEM_FULL, id: 'i1', branch_id: DEPOT.id, quantity: 1, last_inspection_date: null }], // low
      balances: [{ branch_id: HQ.id, total_credit: '10', total_debit: '0', balance: '10.00', entry_count: 1 }],
      todayIso: TODAY,
    })

    const hq = rows.find((r) => r.branch.id === HQ.id)!
    const depot = rows.find((r) => r.branch.id === DEPOT.id)!
    expect(hq).toMatchObject({ staff: 2, vehicles: 2, cash: '10.00', fleetDue: 1, stockIssues: 0, tone: 'alarm' })
    // No ledger entries yet reads as a zero float, not unknown.
    expect(depot).toMatchObject({ staff: 1, vehicles: 0, cash: '0', fleetDue: 0, stockIssues: 1, tone: 'bronze' })
  })

  it('sorts active branches first, then the most urgent, then by name', () => {
    const rows = buildBranchBoard({
      branches: [CLOSED, HQ, DEPOT],
      vehicles: [{ ...VEHICLE_FULL, branch_id: DEPOT.id, last_inspection_date: '2025-01-01' }],
      inventory: [],
      todayIso: TODAY,
    })
    expect(rows.map((r) => r.branch.name)).toEqual([DEPOT.name, HQ.name, CLOSED.name])
    expect(rows[1].tone).toBe('ok')
  })
})

describe('describeBranchWatch', () => {
  it('summarises what needs a look', () => {
    expect(describeBranchWatch({ fleetDue: undefined, stockIssues: 0 })).toBeUndefined()
    expect(describeBranchWatch({ fleetDue: 0, stockIssues: 0 })).toBe('Fleet and stock all clear')
    expect(describeBranchWatch({ fleetDue: 1, stockIssues: 0 })).toBe('1 inspection due')
    expect(describeBranchWatch({ fleetDue: 2, stockIssues: 1 })).toBe('2 inspections due · 1 stock line low or out')
  })
})
