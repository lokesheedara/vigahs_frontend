import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { fireEvent, screen, waitFor, within } from '@testing-library/react'
import { HttpResponse, http } from 'msw'

import { InventoryTypeManager } from '@/components/inventory-types/inventory-type-manager'
import { API_BASE, server, useMockApi } from '@/src/test/msw/server'
import { renderWithQuery, signInAs, signOut } from '@/src/test/render'
import { RETIRED_INVENTORY_TYPE, TOOLS_TYPE } from '@/src/test/fixtures/inventories'

/** Body of the last POST /inventory-types, if any. */
let createBody: Record<string, unknown> | null = null

const listHandler = http.get(`${API_BASE}/inventory-types`, () =>
  HttpResponse.json([TOOLS_TYPE, RETIRED_INVENTORY_TYPE]),
)

describe('InventoryTypeManager', () => {
  useMockApi(listHandler)

  beforeEach(() => {
    createBody = null
  })

  afterEach(() => {
    signOut()
  })

  it('lists every type, active or not, for any authenticated user', async () => {
    signInAs('ADMIN')
    renderWithQuery(<InventoryTypeManager />)

    expect(await screen.findByText('tools')).toBeInTheDocument()
    expect(screen.getByText('Hand and power tools')).toBeInTheDocument()
    expect(screen.getByText('pagers')).toBeInTheDocument()
    const cards = within(screen.getByRole('list', { name: 'Inventory types' }))
    expect(cards.getByText('Active')).toBeInTheDocument()
    expect(cards.getByText('Inactive')).toBeInTheDocument()
  })

  it('lets a branch ADMIN create a type too', async () => {
    signInAs('ADMIN')
    server.use(
      http.post(`${API_BASE}/inventory-types`, async ({ request }) => {
        createBody = (await request.json()) as Record<string, unknown>
        return HttpResponse.json(
          { id: 'type-gloves', name: 'gloves', description: null, is_active: true, created_at: '2026-08-04T22:01:10+05:30' },
          { status: 201 },
        )
      }),
    )

    renderWithQuery(<InventoryTypeManager />)
    await screen.findByText('tools')
    expect(screen.queryByText(/Only an administrator can add new types/)).not.toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: 'New type' }))
    fireEvent.change(await screen.findByLabelText(/^Name/), { target: { value: 'gloves' } })
    fireEvent.click(screen.getByRole('button', { name: 'Create type' }))

    await waitFor(() => expect(createBody).not.toBeNull())
    expect(createBody).toEqual({ name: 'gloves' })
  })

  it('lets a ROOT_ADMIN create a type and renders the name the server stored', async () => {
    signInAs('ROOT_ADMIN')
    server.use(
      http.post(`${API_BASE}/inventory-types`, async ({ request }) => {
        createBody = (await request.json()) as Record<string, unknown>
        // The server lower-cases and collapses whitespace: " ToOlS " -> "tools".
        return HttpResponse.json(
          {
            id: 'type-safety-gear',
            name: 'safety gear',
            description: 'Helmets and vests',
            is_active: true,
            created_at: '2026-08-04T22:01:10+05:30',
          },
          { status: 201 },
        )
      }),
    )

    renderWithQuery(<InventoryTypeManager />)
    await screen.findByText('tools')

    fireEvent.click(screen.getByRole('button', { name: 'New type' }))

    fireEvent.change(await screen.findByLabelText(/^Name/), {
      target: { value: ' SaFeTy Gear ' },
    })
    fireEvent.change(screen.getByLabelText('Description'), {
      target: { value: 'Helmets and vests' },
    })
    fireEvent.click(screen.getByRole('button', { name: 'Create type' }))

    await waitFor(() => expect(createBody).not.toBeNull())
    expect(createBody).toEqual({ name: 'SaFeTy Gear', description: 'Helmets and vests' })
  })

  it('omits a blank description rather than sending an empty string', async () => {
    signInAs('ROOT_ADMIN')
    server.use(
      http.post(`${API_BASE}/inventory-types`, async ({ request }) => {
        createBody = (await request.json()) as Record<string, unknown>
        return HttpResponse.json(
          { ...TOOLS_TYPE, id: 'type-uniforms', name: 'uniforms' },
          { status: 201 },
        )
      }),
    )

    renderWithQuery(<InventoryTypeManager />)
    await screen.findByText('tools')

    fireEvent.click(screen.getByRole('button', { name: 'New type' }))
    fireEvent.change(await screen.findByLabelText(/^Name/), { target: { value: 'uniforms' } })
    fireEvent.click(screen.getByRole('button', { name: 'Create type' }))

    await waitFor(() => expect(createBody).not.toBeNull())
    expect(createBody).toEqual({ name: 'uniforms' })
  })

  it('shows a 409 duplicate name inline on the name field', async () => {
    const message = "An inventory type named 'tools' already exists"
    signInAs('ROOT_ADMIN')
    server.use(
      http.post(`${API_BASE}/inventory-types`, () =>
        HttpResponse.json({ detail: message }, { status: 409 }),
      ),
    )

    renderWithQuery(<InventoryTypeManager />)
    await screen.findByText('tools')

    fireEvent.click(screen.getByRole('button', { name: 'New type' }))
    fireEvent.change(await screen.findByLabelText(/^Name/), { target: { value: 'tools' } })
    fireEvent.click(screen.getByRole('button', { name: 'Create type' }))

    const error = await screen.findByText(message)
    expect(error).toHaveAttribute('role', 'alert')
    expect(error.id).toBe('inventory-type-name-error')
  })

  it('rejects an empty name before sending', async () => {
    signInAs('ROOT_ADMIN')
    renderWithQuery(<InventoryTypeManager />)
    await screen.findByText('tools')

    fireEvent.click(screen.getByRole('button', { name: 'New type' }))
    fireEvent.click(screen.getByRole('button', { name: 'Create type' }))

    expect(await screen.findByText('Name is required')).toBeInTheDocument()
    expect(createBody).toBeNull()
  })
})
