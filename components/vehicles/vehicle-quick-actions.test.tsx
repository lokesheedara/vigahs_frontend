import { beforeEach, describe, expect, it } from 'vitest'
import { fireEvent, screen, waitFor } from '@testing-library/react'
import { HttpResponse, http } from 'msw'

import { VehicleQuickActions } from '@/components/vehicles/vehicle-quick-actions'
import { API_BASE, server, useMockApi } from '@/src/test/msw/server'
import { renderWithQuery } from '@/src/test/render'
import { VEHICLE_FULL, VEHICLE_SPARSE } from '@/src/test/fixtures/vehicles'

let patchBody: Record<string, unknown> | null = null

function mockPatchOk() {
  server.use(
    http.patch(`${API_BASE}/vehicles/:id`, async ({ request }) => {
      patchBody = (await request.json()) as Record<string, unknown>
      return HttpResponse.json({ ...VEHICLE_FULL, ...patchBody })
    }),
  )
}

describe('VehicleQuickActions', () => {
  useMockApi()

  beforeEach(() => {
    patchBody = null
  })

  it('takes one installment off the loan with a single-field patch', async () => {
    mockPatchOk()
    renderWithQuery(<VehicleQuickActions vehicle={VEHICLE_FULL} />)

    expect(screen.getByText('S$81,009.00')).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: /Record installment paid/ }))

    await waitFor(() => expect(patchBody).not.toBeNull())
    // Nothing but the balance — every other stored field is left untouched.
    expect(patchBody).toEqual({ loan_remaining: '76508.50' })
  })

  it('never takes the loan below zero on the last installment', async () => {
    mockPatchOk()
    renderWithQuery(<VehicleQuickActions vehicle={{ ...VEHICLE_FULL, loan_remaining: '1000.00' }} />)

    fireEvent.click(screen.getByRole('button', { name: /Record installment paid/ }))

    await waitFor(() => expect(patchBody).not.toBeNull())
    expect(patchBody).toEqual({ loan_remaining: '0.00' })
  })

  it('logs an inspection with a single-field patch', async () => {
    mockPatchOk()
    renderWithQuery(<VehicleQuickActions vehicle={VEHICLE_FULL} />)

    fireEvent.change(screen.getByLabelText('Log an inspection'), {
      target: { value: '2026-08-04' },
    })
    fireEvent.click(screen.getByRole('button', { name: /Log inspection/ }))

    await waitFor(() => expect(patchBody).not.toBeNull())
    expect(patchBody).toEqual({ last_inspection_date: '2026-08-04' })
  })

  it('offers no installment once the loan is paid off', async () => {
    renderWithQuery(
      <VehicleQuickActions vehicle={{ ...VEHICLE_FULL, loan_remaining: '0.00' }} />,
    )

    expect(screen.queryByRole('button', { name: /Record installment paid/ })).not.toBeInTheDocument()
    expect(screen.getByText('Fully paid')).toBeInTheDocument()
  })

  it('explains when a vehicle has no loan recorded at all', () => {
    renderWithQuery(<VehicleQuickActions vehicle={VEHICLE_SPARSE} />)

    expect(screen.getByText(/Not tracked for this vehicle/)).toBeInTheDocument()
    expect(
      screen.queryByRole('button', { name: /Record installment paid/ }),
    ).not.toBeInTheDocument()
    expect(screen.getByText(/Last logged: never/)).toBeInTheDocument()
  })

  it('surfaces a failed patch without changing the displayed value', async () => {
    server.use(
      http.patch(`${API_BASE}/vehicles/:id`, () =>
        HttpResponse.json({ detail: 'Vehicle not found' }, { status: 404 }),
      ),
    )
    renderWithQuery(<VehicleQuickActions vehicle={VEHICLE_FULL} />)

    fireEvent.click(screen.getByRole('button', { name: /Record installment paid/ }))

    // The balance comes from the server's record, never from an optimistic guess.
    await waitFor(() =>
      expect(screen.getByRole('button', { name: /Record installment paid/ })).toBeEnabled(),
    )
    expect(screen.getByText('S$81,009.00')).toBeInTheDocument()
  })
})
