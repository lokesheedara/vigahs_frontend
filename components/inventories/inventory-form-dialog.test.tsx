import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { fireEvent, screen, waitFor } from '@testing-library/react'
import { HttpResponse, http } from 'msw'

import { InventoryFormDialog } from '@/components/inventories/inventory-form-dialog'
import { API_BASE, server, useMockApi } from '@/src/test/msw/server'
import { renderWithQuery, signOut } from '@/src/test/render'
import { BRANCHES } from '@/src/test/fixtures/branches'
import { ITEM_FULL, TOOLS_TYPE, UNIFORMS_TYPE } from '@/src/test/fixtures/inventories'

// NOTE: the inventory-type and branch controls are Base UI Selects, which need
// real pointer events to open and so can't be driven by `fireEvent` in jsdom.
// These tests therefore assert which of those fields each role gets, and drive
// every submit path through the native inputs (edit mode, where the type is
// already selected). The create body's role difference — ROOT_ADMIN sends
// `branch_id`, a branch ADMIN omits it — is covered by
// `buildInventoryItemCreate` in patch.test.ts.

/** Body of the last PATCH the dialog sent, if any. */
let patchBody: Record<string, unknown> | null = null

function mockPatchOk() {
  server.use(
    http.patch(`${API_BASE}/inventories/:id`, async ({ request }) => {
      patchBody = (await request.json()) as Record<string, unknown>
      // The server answers with the canonical record, which is what gets rendered.
      return HttpResponse.json({ ...ITEM_FULL, ...patchBody })
    }),
  )
}

function renderDialog(props: Partial<React.ComponentProps<typeof InventoryFormDialog>> = {}) {
  return renderWithQuery(
    <InventoryFormDialog
      open
      onOpenChange={() => {}}
      inventoryTypes={[TOOLS_TYPE, UNIFORMS_TYPE]}
      showBranchSelector={false}
      branches={BRANCHES}
      {...props}
    />,
  )
}

describe('InventoryFormDialog', () => {
  useMockApi()

  beforeEach(() => {
    patchBody = null
  })

  afterEach(() => {
    signOut()
  })

  describe('branch field by role', () => {
    it('asks a ROOT_ADMIN for a branch when registering', () => {
      renderDialog({ showBranchSelector: true })

      expect(screen.getByLabelText(/^Branch/)).toBeInTheDocument()
      expect(screen.getByRole('heading', { name: 'Register item' })).toBeInTheDocument()
    })

    it('never shows a branch field to a branch ADMIN', () => {
      renderDialog({ showBranchSelector: false })

      expect(screen.queryByLabelText(/^Branch/)).not.toBeInTheDocument()
      // The rest of the form is identical.
      expect(screen.getByLabelText(/^Item code/)).toBeInTheDocument()
      expect(screen.getByLabelText(/^Inventory type/)).toBeInTheDocument()
    })

    it('blocks a ROOT_ADMIN from registering without a branch', async () => {
      renderDialog({ showBranchSelector: true })

      fireEvent.change(screen.getByLabelText(/^Item code/), {
        target: { value: 'TOOL-014' },
      })
      fireEvent.change(screen.getByLabelText(/^Name/), {
        target: { value: 'Impact drill' },
      })
      fireEvent.click(screen.getByRole('button', { name: 'Register item' }))

      expect(
        await screen.findByText(/required when registering as root admin/i),
      ).toBeInTheDocument()
    })

    it('does not offer a branch field when editing, even for a ROOT_ADMIN', () => {
      // An item's branch is fixed once it exists.
      renderDialog({ item: ITEM_FULL, showBranchSelector: true })

      expect(screen.queryByLabelText(/^Branch/)).not.toBeInTheDocument()
      expect(screen.getByRole('heading', { name: 'Edit item' })).toBeInTheDocument()
    })
  })

  describe('PATCH diff semantics', () => {
    it('sends only the field that changed and leaves the rest untouched', async () => {
      mockPatchOk()
      renderDialog({ item: ITEM_FULL })

      // The form is seeded from the loaded item…
      expect(screen.getByLabelText(/^Item code/)).toHaveValue('TOOL-014')
      expect(screen.getByLabelText(/^Name/)).toHaveValue('Impact drill')
      expect(screen.getByLabelText(/^Quantity/)).toHaveValue('6')
      expect(screen.getByLabelText(/^Unit/)).toHaveValue('pcs')
      expect(screen.getByLabelText(/^EMI per month/)).toHaveValue('4500.50')
      expect(screen.getByLabelText(/^EMIs remaining/)).toHaveValue('18')

      // …the user touches exactly one field.
      fireEvent.change(screen.getByLabelText('Last inspection'), {
        target: { value: '2026-08-04' },
      })
      fireEvent.click(screen.getByRole('button', { name: 'Save changes' }))

      await waitFor(() => expect(patchBody).not.toBeNull())

      // Only that field is in the body: every omitted key keeps its stored value.
      expect(patchBody).toEqual({ last_inspection_date: '2026-08-04' })
      expect(Object.keys(patchBody as object)).toHaveLength(1)
    })

    it('does not null out populated fields the user never touched', async () => {
      mockPatchOk()
      renderDialog({ item: ITEM_FULL })

      // The real-world edit: correct the stock count.
      fireEvent.change(screen.getByLabelText(/^Quantity/), { target: { value: '5' } })
      fireEvent.click(screen.getByRole('button', { name: 'Save changes' }))

      await waitFor(() => expect(patchBody).not.toBeNull())

      expect(patchBody).toEqual({ quantity: 5 })
      for (const field of [
        'make',
        'model',
        'unit',
        'purchase_date',
        'emi_per_month',
        'emis_remaining',
        'last_inspection_date',
        'notes',
        'item_code',
        'name',
        'inventory_type_id',
        'is_active',
      ]) {
        expect(patchBody).not.toHaveProperty(field)
      }
    })

    it('sends an explicit null only for a field the user actually cleared', async () => {
      mockPatchOk()
      renderDialog({ item: ITEM_FULL })

      fireEvent.change(screen.getByLabelText('Notes'), { target: { value: '' } })
      fireEvent.click(screen.getByRole('button', { name: 'Save changes' }))

      await waitFor(() => expect(patchBody).not.toBeNull())

      expect(patchBody).toEqual({ notes: null })
    })

    it('keeps emi_per_month a string so the decimal round-trips unchanged', async () => {
      mockPatchOk()
      renderDialog({ item: ITEM_FULL })

      fireEvent.change(screen.getByLabelText(/^EMI per month/), { target: { value: '5000.25' } })
      fireEvent.click(screen.getByRole('button', { name: 'Save changes' }))

      await waitFor(() => expect(patchBody).not.toBeNull())

      expect(patchBody).toEqual({ emi_per_month: '5000.25' })
      expect(typeof patchBody?.emi_per_month).toBe('string')
    })

    it('sends no request at all when nothing changed', async () => {
      // No PATCH handler is registered, so any request would fail the test.
      const onOpenChange = vi.fn()
      renderDialog({ item: ITEM_FULL, onOpenChange })

      fireEvent.click(screen.getByRole('button', { name: 'Save changes' }))

      await waitFor(() => expect(onOpenChange).toHaveBeenCalledWith(false))
      expect(patchBody).toBeNull()
    })

    it('rejects an EMI amount with more than two decimal places before sending', async () => {
      renderDialog({ item: ITEM_FULL })

      fireEvent.change(screen.getByLabelText(/^EMI per month/), { target: { value: '10.999' } })
      fireEvent.click(screen.getByRole('button', { name: 'Save changes' }))

      expect(await screen.findByText(/up to 2 decimal places/i)).toBeInTheDocument()
      expect(patchBody).toBeNull()
    })

    it('rejects a fractional quantity before sending', async () => {
      renderDialog({ item: ITEM_FULL })

      fireEvent.change(screen.getByLabelText(/^Quantity/), { target: { value: '2.5' } })
      fireEvent.click(screen.getByRole('button', { name: 'Save changes' }))

      expect(await screen.findByText(/whole number, 0 or more/i)).toBeInTheDocument()
      expect(patchBody).toBeNull()
    })
  })

  describe('server errors', () => {
    const DUPLICATE_MESSAGE = "An item with code 'TOOL-015' already exists in this branch"

    it('shows a 409 duplicate item code inline on the item code field', async () => {
      server.use(
        http.patch(`${API_BASE}/inventories/:id`, () =>
          HttpResponse.json({ detail: DUPLICATE_MESSAGE }, { status: 409 }),
        ),
      )
      renderDialog({ item: ITEM_FULL })

      const itemCode = screen.getByLabelText(/^Item code/)
      fireEvent.change(itemCode, { target: { value: 'TOOL-015' } })
      fireEvent.click(screen.getByRole('button', { name: 'Save changes' }))

      // The server's own message, on the offending field — not just a toast.
      const error = await screen.findByText(DUPLICATE_MESSAGE)
      expect(error).toHaveAttribute('role', 'alert')
      expect(error.id).toBe('inventory-item-code-error')
      await waitFor(() => expect(itemCode).toHaveAttribute('aria-invalid', 'true'))
    })

    it('renders a 422 validation array without printing [object Object]', async () => {
      server.use(
        http.patch(`${API_BASE}/inventories/:id`, () =>
          HttpResponse.json(
            {
              detail: [
                {
                  loc: ['body', 'quantity'],
                  msg: 'Input should be greater than or equal to 0',
                  type: 'greater_than_equal',
                },
              ],
            },
            { status: 422 },
          ),
        ),
      )
      renderDialog({ item: ITEM_FULL })

      fireEvent.change(screen.getByLabelText('Make'), { target: { value: 'Makita' } })
      fireEvent.click(screen.getByRole('button', { name: 'Save changes' }))

      expect(
        await screen.findByText('quantity: Input should be greater than or equal to 0'),
      ).toBeInTheDocument()
      expect(screen.queryByText(/\[object Object\]/)).not.toBeInTheDocument()
    })

    it('shows a 422 about an inactive inventory type on the type field', async () => {
      const message = 'Inventory type is inactive or does not exist'
      server.use(
        http.patch(`${API_BASE}/inventories/:id`, () =>
          HttpResponse.json({ detail: message }, { status: 422 }),
        ),
      )
      renderDialog({ item: ITEM_FULL })

      fireEvent.change(screen.getByLabelText('Make'), { target: { value: 'Makita' } })
      fireEvent.click(screen.getByRole('button', { name: 'Save changes' }))

      const error = await screen.findByText(message)
      expect(error.id).toBe('inventory-type-error')
    })

    it('falls back to a form-level banner for an error with no obvious field', async () => {
      server.use(
        http.patch(`${API_BASE}/inventories/:id`, () =>
          HttpResponse.json({ detail: 'Item belongs to another branch' }, { status: 403 }),
        ),
      )
      renderDialog({ item: ITEM_FULL })

      fireEvent.change(screen.getByLabelText('Make'), { target: { value: 'Makita' } })
      fireEvent.click(screen.getByRole('button', { name: 'Save changes' }))

      expect(await screen.findByText('Item belongs to another branch')).toBeInTheDocument()
    })
  })
})
