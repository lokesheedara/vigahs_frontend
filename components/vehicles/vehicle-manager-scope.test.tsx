import { act } from 'react'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { fireEvent, screen, waitFor, within } from '@testing-library/react'
import { HttpResponse, http } from 'msw'

import { VehicleManager } from '@/components/vehicles/vehicle-manager'
import { API_BASE, useMockApi } from '@/src/test/msw/server'
import { ROOT_ADMIN_USER, currentTestUser, renderWithQuery, signInAs, signOut } from '@/src/test/render'
import { BIKE_TYPE, BRANCHES, VEHICLE_FULL } from '@/src/test/fixtures/vehicles'
import { useBranchScopeStore } from '@/src/stores/branch-scope-store'
import { useCreateIntentStore } from '@/src/stores/create-intent-store'

/** Every list request the component made, in order. */
let listRequests: URLSearchParams[] = []

const handlers = [
  http.get(`${API_BASE}/auth/me`, () => HttpResponse.json(currentTestUser())),
  http.get(`${API_BASE}/branches`, () => HttpResponse.json(BRANCHES)),
  http.get(`${API_BASE}/vehicle-types`, () => HttpResponse.json([BIKE_TYPE])),
  http.get(`${API_BASE}/vehicles`, ({ request }) => {
    listRequests.push(new URL(request.url).searchParams)
    return HttpResponse.json({ items: [VEHICLE_FULL], total: 1, page: 1, page_size: 20, pages: 1 })
  }),
]

const VIEWED = BRANCHES[1]

function viewAs(branchId: string) {
  useBranchScopeStore.setState({ branchId, ownerId: ROOT_ADMIN_USER.id })
}

describe('VehicleManager branch scope', () => {
  useMockApi(...handlers)

  beforeEach(() => {
    listRequests = []
  })

  afterEach(() => {
    useBranchScopeStore.getState().clear()
    useCreateIntentStore.getState().consume()
    signOut()
  })

  it('pins the list to the branch a root admin is viewing as and locks the filter', async () => {
    signInAs('ROOT_ADMIN')
    viewAs(VIEWED.id)
    renderWithQuery(<VehicleManager />)

    await screen.findByText('KA01AB1234')

    expect(listRequests.every((request) => request.get('branch_id') === VIEWED.id)).toBe(true)
    expect(screen.queryByLabelText('Filter by branch')).not.toBeInTheDocument()
    expect(await screen.findByRole('status', { name: `Locked to ${VIEWED.name}` })).toBeInTheDocument()
  })

  it('opens the register dialog with the viewed branch locked in', async () => {
    signInAs('ROOT_ADMIN')
    viewAs(VIEWED.id)
    renderWithQuery(<VehicleManager />)
    await screen.findByText('KA01AB1234')
    await screen.findByRole('status', { name: `Locked to ${VIEWED.name}` })

    fireEvent.click(screen.getByRole('button', { name: /Register vehicle/ }))

    const dialog = await screen.findByRole('dialog')
    const branchSelect = within(dialog).getByLabelText(/^Branch/)
    expect(branchSelect).toHaveAttribute('data-disabled')
    expect(branchSelect).toHaveTextContent(VIEWED.name)
    expect(within(dialog).getByText('Set by the branch you are viewing as.')).toBeInTheDocument()
  })

  it('keeps the company view unscoped with the branch filter on offer', async () => {
    signInAs('ROOT_ADMIN')
    renderWithQuery(<VehicleManager />)

    await screen.findByText('KA01AB1234')

    expect(listRequests.every((request) => !request.has('branch_id'))).toBe(true)
    expect(screen.getByLabelText('Filter by branch')).toBeInTheDocument()
    expect(screen.queryByRole('status', { name: /Locked to/ })).not.toBeInTheDocument()
  })

  it('ignores a stored scope for a branch admin', async () => {
    signInAs('ADMIN')
    viewAs(VIEWED.id)
    renderWithQuery(<VehicleManager />)

    await screen.findByText('KA01AB1234')

    expect(listRequests.every((request) => !request.has('branch_id'))).toBe(true)
  })

  it('opens the register dialog when asked from the palette or quick create', async () => {
    signInAs('ROOT_ADMIN')
    renderWithQuery(<VehicleManager />)
    await screen.findByText('KA01AB1234')
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()

    act(() => useCreateIntentStore.getState().request('vehicle'))

    expect(await screen.findByRole('dialog')).toHaveTextContent('Register vehicle')
    await waitFor(() => expect(useCreateIntentStore.getState().pending).toBeNull())
  })
})
