import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { fireEvent, screen, waitFor, within } from '@testing-library/react'
import { HttpResponse, http } from 'msw'

import { InventoryManager } from '@/components/inventories/inventory-manager'
import { API_BASE, server, useMockApi } from '@/src/test/msw/server'
import { currentTestUser, renderWithQuery, signInAs, signOut } from '@/src/test/render'
import { BRANCHES } from '@/src/test/fixtures/branches'
import {
  ITEM_FULL,
  ITEM_SPARSE,
  RETIRED_INVENTORY_TYPE,
  TOOLS_TYPE,
  UNIFORMS_TYPE,
} from '@/src/test/fixtures/inventories'
import type { InventoryItem } from '@/src/types/inventory'

/** Every list request the component made, in order. */
let listRequests: URLSearchParams[] = []

function itemPage(items: InventoryItem[], page: number, total: number, pageSize = 2) {
  return {
    items,
    total,
    page,
    page_size: pageSize,
    pages: Math.ceil(total / pageSize),
  }
}

/** Two pages of two: page 1 holds the fixtures, page 2 holds one more item. */
const THIRD_ITEM: InventoryItem = {
  ...ITEM_FULL,
  id: 'item-3',
  item_code: 'TOOL-099',
  name: 'Angle grinder',
  make: 'Makita',
  model: 'GA5030',
}

const handlers = [
  // Answers with whoever the test signed in as, so a refetch can't change roles.
  http.get(`${API_BASE}/auth/me`, () => HttpResponse.json(currentTestUser())),
  http.get(`${API_BASE}/branches`, () => HttpResponse.json(BRANCHES)),
  http.get(`${API_BASE}/inventory-types`, () =>
    HttpResponse.json([TOOLS_TYPE, UNIFORMS_TYPE, RETIRED_INVENTORY_TYPE]),
  ),
  http.get(`${API_BASE}/inventories`, ({ request }) => {
    const params = new URL(request.url).searchParams
    listRequests.push(params)
    const page = Number(params.get('page') ?? '1')
    return HttpResponse.json(
      page === 1 ? itemPage([ITEM_FULL, ITEM_SPARSE], 1, 3) : itemPage([THIRD_ITEM], 2, 3),
    )
  }),
]

describe('InventoryManager', () => {
  useMockApi(...handlers)

  beforeEach(() => {
    listRequests = []
  })

  afterEach(() => {
    signOut()
  })

  it('renders a page of items as cards, and as a table in list view', async () => {
    signInAs('ROOT_ADMIN')
    renderWithQuery(<InventoryManager />)

    expect(await screen.findByText('TOOL-014')).toBeInTheDocument()
    const list = within(screen.getByRole('region', { name: 'Inventory list' }))
    expect(list.getByText('UNI-002')).toBeInTheDocument()
    expect(list.getByRole('heading', { name: 'Impact drill' })).toBeInTheDocument()

    // The list view is the same data as a table.
    fireEvent.click(screen.getByRole('button', { name: 'List view' }))
    const table = within(list.getByRole('table'))
    expect(table.getByText('Impact drill')).toBeInTheDocument()

    // inventory_type_id resolved to a name via the types list.
    expect(table.getByText('tools')).toBeInTheDocument()
    expect(table.getByText('uniforms')).toBeInTheDocument()

    expect(table.getByText('Bosch GSB 600')).toBeInTheDocument()
    // quantity + unit, and a bare count when the item has no unit.
    expect(table.getByText('6 pcs')).toBeInTheDocument()
    const sparseRow = table.getByRole('row', { name: /UNI-002/ })
    expect(within(sparseRow).getByText('1')).toBeInTheDocument()
    // emi_per_month is a decimal string, formatted as SGD for display.
    expect(table.getByText('S$4,500.50')).toBeInTheDocument()

    // The sparse item's unset fields render as dashes, not "null".
    expect(table.getAllByText('—').length).toBeGreaterThan(0)

    // is_active (and stock level) from the server.
    expect(table.getByText('Active')).toBeInTheDocument()
    expect(table.getByText('Inactive')).toBeInTheDocument()
  })

  it('drives pagination from the page/page_size params and the returned envelope', async () => {
    signInAs('ROOT_ADMIN')
    renderWithQuery(<InventoryManager />)

    await screen.findByText('TOOL-014')

    // Counts come from the envelope (total 3, page_size 2 -> 2 pages).
    expect(screen.getByText(/Showing/)).toHaveTextContent('Showing 1–2 of 3')
    expect(screen.getByText('Page 1 of 2')).toBeInTheDocument()

    const firstRequest = listRequests[0]
    expect(firstRequest.get('page')).toBe('1')
    expect(firstRequest.get('page_size')).toBe('20')

    expect(screen.getByLabelText('Previous page')).toBeDisabled()

    fireEvent.click(screen.getByLabelText('Next page'))

    expect(await screen.findByText('TOOL-099')).toBeInTheDocument()
    expect(listRequests[listRequests.length - 1].get('page')).toBe('2')
    expect(screen.getByText('Page 2 of 2')).toBeInTheDocument()
    expect(screen.getByText(/Showing/)).toHaveTextContent('Showing 3–3 of 3')
  })

  it('offers both the branch and type filters to a ROOT_ADMIN', async () => {
    signInAs('ROOT_ADMIN')
    renderWithQuery(<InventoryManager />)

    await screen.findByText('TOOL-014')

    expect(screen.getByLabelText('Filter by branch')).toBeInTheDocument()
    expect(screen.getByLabelText('Filter by inventory type')).toBeInTheDocument()
  })

  it('hides the branch filter from a branch ADMIN and never sends branch_id', async () => {
    signInAs('ADMIN')
    renderWithQuery(<InventoryManager />)

    await screen.findByText('TOOL-014')

    expect(screen.queryByLabelText('Filter by branch')).not.toBeInTheDocument()
    // The type filter is still available to a branch admin.
    expect(screen.getByLabelText('Filter by inventory type')).toBeInTheDocument()

    for (const request of listRequests) {
      expect(request.has('branch_id')).toBe(false)
    }
  })

  it('sends active_only only while the filter is on', async () => {
    signInAs('ADMIN')
    renderWithQuery(<InventoryManager />)

    await screen.findByText('TOOL-014')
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
      http.get(`${API_BASE}/inventories`, () =>
        HttpResponse.json({ detail: 'Something broke' }, { status: 500 }),
      ),
    )

    renderWithQuery(<InventoryManager />)

    expect(await screen.findByText('The server ran into a problem. Please try again shortly.')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Try again' })).toBeInTheDocument()
  })
})
