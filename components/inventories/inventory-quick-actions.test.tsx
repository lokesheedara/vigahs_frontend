import { beforeEach, describe, expect, it } from 'vitest'
import { fireEvent, screen, waitFor } from '@testing-library/react'
import { HttpResponse, http } from 'msw'

import { InventoryQuickActions } from '@/components/inventories/inventory-quick-actions'
import { API_BASE, server, useMockApi } from '@/src/test/msw/server'
import { renderWithQuery } from '@/src/test/render'
import { ITEM_FULL, ITEM_SPARSE } from '@/src/test/fixtures/inventories'

let patchBody: Record<string, unknown> | null = null

function mockPatchOk() {
  server.use(
    http.patch(`${API_BASE}/inventories/:id`, async ({ request }) => {
      patchBody = (await request.json()) as Record<string, unknown>
      return HttpResponse.json({ ...ITEM_FULL, ...patchBody })
    }),
  )
}

describe('InventoryQuickActions', () => {
  useMockApi()

  beforeEach(() => {
    patchBody = null
  })

  it('adjusts the stock quantity with a single-field patch', async () => {
    mockPatchOk()
    renderWithQuery(<InventoryQuickActions item={ITEM_FULL} />)

    expect(screen.getByText('6')).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: 'Remove one from stock' }))

    await waitFor(() => expect(patchBody).not.toBeNull())
    // Nothing but the count — every other stored field is left untouched.
    expect(patchBody).toEqual({ quantity: 5 })
  })

  it('decrements EMIs remaining with a single-field patch', async () => {
    mockPatchOk()
    renderWithQuery(<InventoryQuickActions item={ITEM_FULL} />)

    fireEvent.click(screen.getByRole('button', { name: 'Record one EMI paid' }))

    await waitFor(() => expect(patchBody).not.toBeNull())
    expect(patchBody).toEqual({ emis_remaining: 17 })
  })

  it('logs an inspection with a single-field patch', async () => {
    mockPatchOk()
    renderWithQuery(<InventoryQuickActions item={ITEM_FULL} />)

    fireEvent.change(screen.getByLabelText('Log an inspection'), {
      target: { value: '2026-08-04' },
    })
    fireEvent.click(screen.getByRole('button', { name: /Log inspection/ }))

    await waitFor(() => expect(patchBody).not.toBeNull())
    expect(patchBody).toEqual({ last_inspection_date: '2026-08-04' })
  })

  it('cannot take the quantity below zero', () => {
    renderWithQuery(<InventoryQuickActions item={{ ...ITEM_FULL, quantity: 0 }} />)

    expect(screen.getByRole('button', { name: 'Remove one from stock' })).toBeDisabled()
    expect(screen.getByText('Out of stock')).toBeInTheDocument()
  })

  it('cannot take EMIs remaining below zero', () => {
    renderWithQuery(<InventoryQuickActions item={{ ...ITEM_FULL, emis_remaining: 0 }} />)

    expect(screen.getByRole('button', { name: 'Record one EMI paid' })).toBeDisabled()
    expect(screen.getByText('Fully paid')).toBeInTheDocument()
  })

  it('explains when an item has no EMI schedule at all', () => {
    renderWithQuery(<InventoryQuickActions item={ITEM_SPARSE} />)

    expect(screen.getByText(/Not tracked for this item/)).toBeInTheDocument()
    expect(
      screen.queryByRole('button', { name: 'Record one EMI paid' }),
    ).not.toBeInTheDocument()
    // The quantity control is always available — quantity is never unset.
    expect(screen.getByRole('button', { name: 'Add one to stock' })).toBeInTheDocument()
    expect(screen.getByText(/Last logged: never/)).toBeInTheDocument()
  })

  it('surfaces a failed patch without changing the displayed value', async () => {
    server.use(
      http.patch(`${API_BASE}/inventories/:id`, () =>
        HttpResponse.json({ detail: 'Item not found' }, { status: 404 }),
      ),
    )
    renderWithQuery(<InventoryQuickActions item={ITEM_FULL} />)

    fireEvent.click(screen.getByRole('button', { name: 'Remove one from stock' }))

    // The count comes from the server's record, never from an optimistic guess.
    await waitFor(() =>
      expect(screen.getByRole('button', { name: 'Remove one from stock' })).toBeEnabled(),
    )
    expect(screen.getByText('6')).toBeInTheDocument()
  })
})
