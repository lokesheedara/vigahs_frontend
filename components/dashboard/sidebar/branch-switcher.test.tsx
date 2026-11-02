import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { fireEvent, screen, waitFor } from '@testing-library/react'
import { HttpResponse, http } from 'msw'

import { API_BASE, useMockApi } from '@/src/test/msw/server'
import { ROOT_ADMIN_USER, renderWithQuery, signInAs, signOut } from '@/src/test/render'
import { BRANCHES } from '@/src/test/fixtures/branches'
import { BALANCES } from '@/src/test/fixtures/petty-cash'
import { useBranchScopeStore } from '@/src/stores/branch-scope-store'
import { BranchSwitcher } from './branch-switcher'

const push = vi.fn()
let pathname = '/vehicles/vehicle-1'

vi.mock('next/navigation', () => ({
  useRouter: () => ({ push }),
  usePathname: () => pathname,
}))

const handlers = [
  http.get(`${API_BASE}/branches`, () => HttpResponse.json(BRANCHES)),
  http.get(`${API_BASE}/branches/:id`, ({ params }) =>
    HttpResponse.json(BRANCHES.find((b) => b.id === params.id)),
  ),
  http.get(`${API_BASE}/employees/`, () => HttpResponse.json([])),
  http.get(`${API_BASE}/petty-cash/balance`, () => HttpResponse.json(BALANCES)),
]

describe('BranchSwitcher', () => {
  useMockApi(...handlers)

  beforeEach(() => {
    push.mockReset()
    pathname = '/vehicles/vehicle-1'
  })

  afterEach(() => {
    useBranchScopeStore.getState().clear()
    signOut()
  })

  it('lets a root admin search for a branch and view the console as it', async () => {
    signInAs('ROOT_ADMIN')
    renderWithQuery(<BranchSwitcher rail={false} />)

    fireEvent.click(screen.getByRole('button', { name: /Switch branch. Current: All branches/ }))
    const search = await screen.findByRole('combobox', { name: 'Find a branch' })
    await screen.findByRole('option', { name: /Mysuru Depot/ })

    fireEvent.change(search, { target: { value: 'mysuru' } })
    fireEvent.keyDown(search, { key: 'Enter' })

    expect(useBranchScopeStore.getState()).toMatchObject({ branchId: 'branch-2', ownerId: ROOT_ADMIN_USER.id })
    // Leaves the other branch's record for the module's list.
    expect(push).toHaveBeenCalledWith('/vehicles')
  })

  it('returns to the company view from the same list', async () => {
    signInAs('ROOT_ADMIN')
    pathname = '/dashboard'
    useBranchScopeStore.setState({ branchId: 'branch-2', ownerId: ROOT_ADMIN_USER.id })
    renderWithQuery(<BranchSwitcher rail={false} />)

    fireEvent.click(await screen.findByRole('button', { name: /Current: Mysuru Depot/ }))
    fireEvent.click(await screen.findByRole('option', { name: /Company-wide view/ }))

    await waitFor(() => expect(useBranchScopeStore.getState().branchId).toBeNull())
    expect(push).not.toHaveBeenCalled()
  })

  it('shows a branch admin their own branch with nothing to switch', async () => {
    signInAs('ADMIN')
    renderWithQuery(<BranchSwitcher rail={false} />)

    expect(await screen.findByText('Bengaluru HQ')).toBeInTheDocument()
    expect(screen.getByText('Your branch')).toBeInTheDocument()
    expect(screen.queryByRole('button')).not.toBeInTheDocument()
  })
})
