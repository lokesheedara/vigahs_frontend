import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { screen } from '@testing-library/react'
import { HttpResponse, http } from 'msw'

import { PettyCashManager } from '@/components/petty-cash/petty-cash-manager'
import { API_BASE, useMockApi } from '@/src/test/msw/server'
import { ROOT_ADMIN_USER, currentTestUser, renderWithQuery, signInAs, signOut } from '@/src/test/render'
import { BRANCHES } from '@/src/test/fixtures/branches'
import { BALANCES, CREDIT_ENTRY } from '@/src/test/fixtures/petty-cash'
import { useBranchScopeStore } from '@/src/stores/branch-scope-store'

let listRequests: URLSearchParams[] = []
let balanceRequests: URLSearchParams[] = []

const handlers = [
  http.get(`${API_BASE}/auth/me`, () => HttpResponse.json(currentTestUser())),
  http.get(`${API_BASE}/branches`, () => HttpResponse.json(BRANCHES)),
  http.get(`${API_BASE}/petty-cash/balance`, ({ request }) => {
    balanceRequests.push(new URL(request.url).searchParams)
    return HttpResponse.json(BALANCES.slice(0, 1))
  }),
  http.get(`${API_BASE}/petty-cash`, ({ request }) => {
    listRequests.push(new URL(request.url).searchParams)
    return HttpResponse.json({ items: [CREDIT_ENTRY], total: 1, page: 1, page_size: 20, pages: 1 })
  }),
]

describe('PettyCashManager branch scope', () => {
  useMockApi(...handlers)

  beforeEach(() => {
    listRequests = []
    balanceRequests = []
  })

  afterEach(() => {
    useBranchScopeStore.getState().clear()
    signOut()
  })

  it('scopes both the ledger and the balance to the branch being viewed', async () => {
    signInAs('ROOT_ADMIN')
    useBranchScopeStore.setState({ branchId: 'branch-2', ownerId: ROOT_ADMIN_USER.id })
    renderWithQuery(<PettyCashManager />)

    await screen.findByText('+S$10,000.00')

    expect(listRequests.length).toBeGreaterThan(0)
    expect(listRequests.every((request) => request.get('branch_id') === 'branch-2')).toBe(true)
    expect(balanceRequests.every((request) => request.get('branch_id') === 'branch-2')).toBe(true)
    expect(screen.queryByLabelText('Filter by branch')).not.toBeInTheDocument()
  })

  it('ignores a scope chosen by a different user in the same tab', async () => {
    signInAs('ROOT_ADMIN')
    useBranchScopeStore.setState({ branchId: 'branch-2', ownerId: 'someone-else' })
    renderWithQuery(<PettyCashManager />)

    await screen.findByText('+S$10,000.00')

    expect(listRequests.every((request) => !request.has('branch_id'))).toBe(true)
    expect(screen.getByLabelText('Filter by branch')).toBeInTheDocument()
  })
})
