import { describe, expect, it } from 'vitest'

import { BRANCHES } from '@/src/test/fixtures/branches'
import { BALANCES } from '@/src/test/fixtures/petty-cash'
import type { Branch, Employee } from '@/src/types/domain'
import { COMPANY_OPTION_ID, branchStatLine, buildBranchSwitcherGroups } from './branch-switcher-items'

const CLOSED: Branch = { ...BRANCHES[0], id: 'branch-0', name: 'Aardvark Yard', is_active: false }
/** Only the fields the switcher reads. */
const STAFF = { id: 'e1', branch_id: 'branch-1', is_active: true } as Employee

describe('buildBranchSwitcherGroups', () => {
  it('puts the company view first, then active branches by name', () => {
    const [company, branches] = buildBranchSwitcherGroups({ branches: [CLOSED, ...BRANCHES] })
    expect(company.items.map((i) => [i.id, i.hint])).toEqual([[COMPANY_OPTION_ID, 'All 3 branches']])
    expect(branches.items.map((i) => i.label)).toEqual(['Bengaluru HQ', 'Mysuru Depot', 'Aardvark Yard'])
  })

  it('describes each branch by staff and float once known', () => {
    const [, branches] = buildBranchSwitcherGroups({ branches: BRANCHES, employees: [STAFF], balances: BALANCES })
    expect(branches.items[0].hint).toBe('1 staff · S$3,749.50 float')
    expect(branches.items[1].hint).toBe('0 staff · S$10,000.00 float')
  })
})

describe('branchStatLine', () => {
  it('falls back to the address and flags an inactive branch', () => {
    expect(branchStatLine(BRANCHES[0], undefined, undefined)).toBe(BRANCHES[0].address)
    expect(branchStatLine(CLOSED, 4, undefined)).toBe('Inactive · 4 staff')
  })
})
