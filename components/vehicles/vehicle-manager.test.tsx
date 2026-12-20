import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { fireEvent, screen, waitFor, within } from '@testing-library/react'
import { HttpResponse, http } from 'msw'

import { VehicleManager } from '@/components/vehicles/vehicle-manager'
import { API_BASE, server, useMockApi } from '@/src/test/msw/server'
import { currentTestUser, renderWithQuery, signInAs, signOut } from '@/src/test/render'
import {
  BIKE_TYPE,
  BRANCHES,
  RETIRED_TYPE,
  VAN_TYPE,
  VEHICLE_FULL,
  VEHICLE_SPARSE,
} from '@/src/test/fixtures/vehicles'
import type { Vehicle } from '@/src/types/vehicle'

/** Every list request the component made, in order. */
let listRequests: URLSearchParams[] = []

function vehiclePage(items: Vehicle[], page: number, total: number, pageSize = 2) {
  return {
    items,
    total,
    page,
    page_size: pageSize,
    pages: Math.ceil(total / pageSize),
  }
}

/** Two pages of two: page 1 holds the fixtures, page 2 holds one more vehicle. */
const THIRD_VEHICLE: Vehicle = {
  ...VEHICLE_FULL,
  id: 'vehicle-3',
  registration_number: 'KA03CD7777',
  make: 'Mahindra',
  model: 'Bolero',
}

const handlers = [
  // Answers with whoever the test signed in as, so a refetch can't change roles.
  http.get(`${API_BASE}/auth/me`, () => HttpResponse.json(currentTestUser())),
  http.get(`${API_BASE}/branches`, () => HttpResponse.json(BRANCHES)),
  http.get(`${API_BASE}/vehicle-types`, () =>
    HttpResponse.json([BIKE_TYPE, VAN_TYPE, RETIRED_TYPE]),
  ),
  http.get(`${API_BASE}/vehicles`, ({ request }) => {
    const params = new URL(request.url).searchParams
    listRequests.push(params)
    const page = Number(params.get('page') ?? '1')
    return HttpResponse.json(
      page === 1
        ? vehiclePage([VEHICLE_FULL, VEHICLE_SPARSE], 1, 3)
        : vehiclePage([THIRD_VEHICLE], 2, 3),
    )
  }),
]

describe('VehicleManager', () => {
  useMockApi(...handlers)

  beforeEach(() => {
    listRequests = []
  })

  afterEach(() => {
    signOut()
  })

  it('renders a page of vehicles as cards, and as a table in list view', async () => {
    signInAs('ROOT_ADMIN')
    renderWithQuery(<VehicleManager />)

    expect(await screen.findByText('KA01AB1234')).toBeInTheDocument()
    const list = within(screen.getByRole('region', { name: 'Vehicles list' }))
    expect(list.getByText('KA09XY5555')).toBeInTheDocument()
    expect(list.getByRole('link', { name: 'Open KA01AB1234' })).toHaveAttribute(
      'href',
      `/vehicles/${VEHICLE_FULL.id}`,
    )

    // The list view is the same data as a table.
    fireEvent.click(screen.getByRole('button', { name: 'List view' }))
    const table = within(list.getByRole('table'))

    // vehicle_type_id resolved to a name via the types list.
    expect(table.getByText('bike')).toBeInTheDocument()
    expect(table.getByText('van')).toBeInTheDocument()

    expect(table.getByText('Honda Activa')).toBeInTheDocument()
    // monthly_installment is a decimal string, formatted as SGD for display.
    expect(table.getByText('S$4,500.50')).toBeInTheDocument()
    expect(table.getByText('S$81,009.00')).toBeInTheDocument()

    // The sparse vehicle's unset fields render as dashes, not "null".
    expect(table.getAllByText('—').length).toBeGreaterThan(0)

    // is_active from the server.
    expect(table.getByText('Active')).toBeInTheDocument()
    expect(table.getByText('Inactive')).toBeInTheDocument()
  })

  it('drives pagination from the page/page_size params and the returned envelope', async () => {
    signInAs('ROOT_ADMIN')
    renderWithQuery(<VehicleManager />)

    await screen.findByText('KA01AB1234')

    // Counts come from the envelope (total 3, page_size 2 -> 2 pages).
    expect(screen.getByText(/Showing/)).toHaveTextContent('Showing 1–2 of 3')
    expect(screen.getByText('Page 1 of 2')).toBeInTheDocument()

    const firstRequest = listRequests[0]
    expect(firstRequest.get('page')).toBe('1')
    expect(firstRequest.get('page_size')).toBe('20')

    expect(screen.getByLabelText('Previous page')).toBeDisabled()

    fireEvent.click(screen.getByLabelText('Next page'))

    expect(await screen.findByText('KA03CD7777')).toBeInTheDocument()
    expect(listRequests[listRequests.length - 1].get('page')).toBe('2')
    expect(screen.getByText('Page 2 of 2')).toBeInTheDocument()
    expect(screen.getByText(/Showing/)).toHaveTextContent('Showing 3–3 of 3')
  })

  it('offers both the branch and type filters to a ROOT_ADMIN', async () => {
    signInAs('ROOT_ADMIN')
    renderWithQuery(<VehicleManager />)

    await screen.findByText('KA01AB1234')

    expect(screen.getByLabelText('Filter by branch')).toBeInTheDocument()
    expect(screen.getByLabelText('Filter by vehicle type')).toBeInTheDocument()
  })

  it('hides the branch filter from a branch ADMIN and never sends branch_id', async () => {
    signInAs('ADMIN')
    renderWithQuery(<VehicleManager />)

    await screen.findByText('KA01AB1234')

    expect(screen.queryByLabelText('Filter by branch')).not.toBeInTheDocument()
    // The type filter is still available to a branch admin.
    expect(screen.getByLabelText('Filter by vehicle type')).toBeInTheDocument()

    for (const request of listRequests) {
      expect(request.has('branch_id')).toBe(false)
    }
  })

  it('sends active_only only while the filter is on', async () => {
    signInAs('ADMIN')
    renderWithQuery(<VehicleManager />)

    await screen.findByText('KA01AB1234')
    expect(listRequests[0].has('active_only')).toBe(false)

    fireEvent.click(screen.getByRole('radio', { name: 'Active' }))

    await waitFor(() => {
      expect(listRequests[listRequests.length - 1].get('active_only')).toBe('true')
    })
    // Changing a filter returns to the first page.
    expect(listRequests[listRequests.length - 1].get('page')).toBe('1')
  })

  it('surfaces a failed list with a retry action', async () => {
    signInAs('ADMIN')
    server.use(
      http.get(`${API_BASE}/vehicles`, () =>
        HttpResponse.json({ detail: 'Something broke' }, { status: 500 }),
      ),
    )

    renderWithQuery(<VehicleManager />)

    expect(await screen.findByText('The server ran into a problem. Please try again shortly.')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Try again' })).toBeInTheDocument()
  })
})
