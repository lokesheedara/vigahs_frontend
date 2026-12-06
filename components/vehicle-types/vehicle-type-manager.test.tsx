import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { fireEvent, screen, waitFor, within } from '@testing-library/react'
import { HttpResponse, http } from 'msw'

import { VehicleTypeManager } from '@/components/vehicle-types/vehicle-type-manager'
import { API_BASE, server, useMockApi } from '@/src/test/msw/server'
import { renderWithQuery, signInAs, signOut } from '@/src/test/render'
import { BIKE_TYPE, RETIRED_TYPE } from '@/src/test/fixtures/vehicles'

/** Body of the last POST /vehicle-types, if any. */
let createBody: Record<string, unknown> | null = null

const listHandler = http.get(`${API_BASE}/vehicle-types`, () =>
  HttpResponse.json([BIKE_TYPE, RETIRED_TYPE]),
)

describe('VehicleTypeManager', () => {
  useMockApi(listHandler)

  beforeEach(() => {
    createBody = null
  })

  afterEach(() => {
    signOut()
  })

  it('lists every type, active or not, for any authenticated user', async () => {
    signInAs('ADMIN')
    renderWithQuery(<VehicleTypeManager />)

    expect(await screen.findByText('bike')).toBeInTheDocument()
    expect(screen.getByText('Two wheeler')).toBeInTheDocument()
    expect(screen.getByText('rickshaw')).toBeInTheDocument()
    const cards = within(screen.getByRole('list', { name: 'Vehicle types' }))
    expect(cards.getByText('Active')).toBeInTheDocument()
    expect(cards.getByText('Inactive')).toBeInTheDocument()
  })

  it('lets a branch ADMIN create a type too', async () => {
    signInAs('ADMIN')
    server.use(
      http.post(`${API_BASE}/vehicle-types`, async ({ request }) => {
        createBody = (await request.json()) as Record<string, unknown>
        return HttpResponse.json(
          { id: 'type-van', name: 'van', description: null, is_active: true, created_at: '2026-08-04T22:01:10+05:30' },
          { status: 201 },
        )
      }),
    )

    renderWithQuery(<VehicleTypeManager />)
    await screen.findByText('bike')
    expect(screen.queryByText(/Only an administrator can add new types/)).not.toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: 'New type' }))
    fireEvent.change(await screen.findByLabelText(/^Name/), { target: { value: 'van' } })
    fireEvent.click(screen.getByRole('button', { name: 'Create type' }))

    await waitFor(() => expect(createBody).not.toBeNull())
    expect(createBody).toEqual({ name: 'van' })
  })

  it('lets a ROOT_ADMIN create a type and renders the name the server stored', async () => {
    signInAs('ROOT_ADMIN')
    server.use(
      http.post(`${API_BASE}/vehicle-types`, async ({ request }) => {
        createBody = (await request.json()) as Record<string, unknown>
        // The server lower-cases and collapses whitespace: " BiKe " -> "bike".
        return HttpResponse.json(
          {
            id: 'type-scooter',
            name: 'scooter',
            description: 'Two wheeler',
            is_active: true,
            created_at: '2026-08-04T22:01:10+05:30',
          },
          { status: 201 },
        )
      }),
    )

    renderWithQuery(<VehicleTypeManager />)
    await screen.findByText('bike')

    fireEvent.click(screen.getByRole('button', { name: 'New type' }))

    fireEvent.change(await screen.findByLabelText(/^Name/), { target: { value: ' ScOoTeR ' } })
    fireEvent.change(screen.getByLabelText('Description'), {
      target: { value: 'Two wheeler' },
    })
    fireEvent.click(screen.getByRole('button', { name: 'Create type' }))

    await waitFor(() => expect(createBody).not.toBeNull())
    expect(createBody).toEqual({ name: 'ScOoTeR', description: 'Two wheeler' })
  })

  it('omits a blank description rather than sending an empty string', async () => {
    signInAs('ROOT_ADMIN')
    server.use(
      http.post(`${API_BASE}/vehicle-types`, async ({ request }) => {
        createBody = (await request.json()) as Record<string, unknown>
        return HttpResponse.json({ ...BIKE_TYPE, id: 'type-van', name: 'van' }, { status: 201 })
      }),
    )

    renderWithQuery(<VehicleTypeManager />)
    await screen.findByText('bike')

    fireEvent.click(screen.getByRole('button', { name: 'New type' }))
    fireEvent.change(await screen.findByLabelText(/^Name/), { target: { value: 'van' } })
    fireEvent.click(screen.getByRole('button', { name: 'Create type' }))

    await waitFor(() => expect(createBody).not.toBeNull())
    expect(createBody).toEqual({ name: 'van' })
  })

  it('shows a 409 duplicate name inline on the name field', async () => {
    const message = "A vehicle type named 'bike' already exists"
    signInAs('ROOT_ADMIN')
    server.use(
      http.post(`${API_BASE}/vehicle-types`, () =>
        HttpResponse.json({ detail: message }, { status: 409 }),
      ),
    )

    renderWithQuery(<VehicleTypeManager />)
    await screen.findByText('bike')

    fireEvent.click(screen.getByRole('button', { name: 'New type' }))
    fireEvent.change(await screen.findByLabelText(/^Name/), { target: { value: 'bike' } })
    fireEvent.click(screen.getByRole('button', { name: 'Create type' }))

    const error = await screen.findByText(message)
    expect(error).toHaveAttribute('role', 'alert')
    expect(error.id).toBe('vehicle-type-name-error')
  })

  it('rejects an empty name before sending', async () => {
    signInAs('ROOT_ADMIN')
    renderWithQuery(<VehicleTypeManager />)
    await screen.findByText('bike')

    fireEvent.click(screen.getByRole('button', { name: 'New type' }))
    fireEvent.click(screen.getByRole('button', { name: 'Create type' }))

    expect(await screen.findByText('Name is required')).toBeInTheDocument()
    expect(createBody).toBeNull()
  })
})
