import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { fireEvent, screen, waitFor } from '@testing-library/react'
import { HttpResponse, http } from 'msw'

import { PettyCashFormDialog } from '@/components/petty-cash/petty-cash-form-dialog'
import { API_BASE, server, useMockApi } from '@/src/test/msw/server'
import { renderWithQuery, signOut } from '@/src/test/render'
import { BRANCHES } from '@/src/test/fixtures/branches'
import { DEBIT_ENTRY } from '@/src/test/fixtures/petty-cash'

// NOTE: the movement and branch controls are Base UI Selects, which need real
// pointer events to open and so can't be driven by `fireEvent` in jsdom. These
// tests therefore assert which of those fields each role gets, and drive every
// submit path through the native inputs. The create body's role difference —
// ROOT_ADMIN sends `branch_id`, a branch ADMIN omits it — is covered by
// `buildPettyCashEntryCreate` in patch.test.ts.

/** Body of the last PATCH the dialog sent, if any. */
let patchBody: Record<string, unknown> | null = null

function mockPatchOk() {
  server.use(
    http.patch(`${API_BASE}/petty-cash/:id`, async ({ request }) => {
      patchBody = (await request.json()) as Record<string, unknown>
      // The server answers with the canonical record, which is what gets rendered.
      return HttpResponse.json({ ...DEBIT_ENTRY, ...patchBody })
    }),
  )
}

function renderDialog(
  props: Partial<React.ComponentProps<typeof PettyCashFormDialog>> = {},
) {
  return renderWithQuery(
    <PettyCashFormDialog
      open
      onOpenChange={() => {}}
      showBranchSelector={false}
      branches={BRANCHES}
      {...props}
    />,
  )
}

describe('PettyCashFormDialog', () => {
  useMockApi()

  beforeEach(() => {
    patchBody = null
  })

  afterEach(() => {
    signOut()
  })

  describe('branch field by role', () => {
    it('asks a ROOT_ADMIN for a branch when recording', () => {
      renderDialog({ showBranchSelector: true })

      expect(screen.getByLabelText(/^Branch/)).toBeInTheDocument()
      expect(screen.getByRole('heading', { name: 'Record movement' })).toBeInTheDocument()
    })

    it('never shows a branch field to a branch ADMIN', () => {
      renderDialog({ showBranchSelector: false })

      expect(screen.queryByLabelText(/^Branch/)).not.toBeInTheDocument()
      // The rest of the form is identical.
      expect(screen.getByLabelText(/^Amount/)).toBeInTheDocument()
      expect(screen.getByLabelText(/^Movement/)).toBeInTheDocument()
    })

    it('blocks a ROOT_ADMIN from posting without a branch', async () => {
      renderDialog({ showBranchSelector: true })

      fireEvent.change(screen.getByLabelText(/^Amount/), { target: { value: '500' } })
      fireEvent.click(screen.getByRole('button', { name: 'Record movement' }))

      expect(
        await screen.findByText(/required when posting as root admin/i),
      ).toBeInTheDocument()
    })

    it('does not offer a branch field when correcting, even for a ROOT_ADMIN', () => {
      // Moving an entry between branches would rewrite two balances.
      renderDialog({ entry: DEBIT_ENTRY, showBranchSelector: true })

      expect(screen.queryByLabelText(/^Branch/)).not.toBeInTheDocument()
      expect(screen.getByRole('heading', { name: 'Correct entry' })).toBeInTheDocument()
    })
  })

  describe('validation', () => {
    it('rejects a zero amount — the API requires more than zero', async () => {
      renderDialog({ entry: DEBIT_ENTRY })

      fireEvent.change(screen.getByLabelText(/^Amount/), { target: { value: '0' } })
      fireEvent.click(screen.getByRole('button', { name: 'Save changes' }))

      expect(await screen.findByText(/more than zero/i)).toBeInTheDocument()
      expect(patchBody).toBeNull()
    })

    it('rejects an amount with more than two decimal places before sending', async () => {
      renderDialog({ entry: DEBIT_ENTRY })

      fireEvent.change(screen.getByLabelText(/^Amount/), { target: { value: '10.999' } })
      fireEvent.click(screen.getByRole('button', { name: 'Save changes' }))

      expect(await screen.findByText(/up to 2 decimal places/i)).toBeInTheDocument()
      expect(patchBody).toBeNull()
    })

    it('rejects a cleared entry date rather than sending a null', async () => {
      renderDialog({ entry: DEBIT_ENTRY })

      fireEvent.change(screen.getByLabelText(/^Entry date/), { target: { value: '' } })
      fireEvent.click(screen.getByRole('button', { name: 'Save changes' }))

      expect(await screen.findByText(/Entry date is required/i)).toBeInTheDocument()
      expect(patchBody).toBeNull()
    })
  })

  describe('PATCH diff semantics', () => {
    it('seeds the form from the loaded entry', () => {
      renderDialog({ entry: DEBIT_ENTRY })

      expect(screen.getByLabelText(/^Amount/)).toHaveValue('1250.50')
      expect(screen.getByLabelText(/^Entry date/)).toHaveValue('2026-08-04')
      expect(screen.getByLabelText(/^Category/)).toHaveValue('fuel')
      expect(screen.getByLabelText(/^Reference no/)).toHaveValue('VCH-1042')
      expect(screen.getByLabelText(/^Description/)).toHaveValue('Diesel for the pickup')
    })

    it('sends only the field that changed and leaves the rest untouched', async () => {
      mockPatchOk()
      renderDialog({ entry: DEBIT_ENTRY })

      fireEvent.change(screen.getByLabelText(/^Entry date/), {
        target: { value: '2026-08-05' },
      })
      fireEvent.click(screen.getByRole('button', { name: 'Save changes' }))

      await waitFor(() => expect(patchBody).not.toBeNull())

      // Only that field is in the body: every omitted key keeps its stored value.
      expect(patchBody).toEqual({ entry_date: '2026-08-05' })
      expect(Object.keys(patchBody as object)).toHaveLength(1)
    })

    it('keeps the amount a string so the decimal round-trips unchanged', async () => {
      mockPatchOk()
      renderDialog({ entry: DEBIT_ENTRY })

      fireEvent.change(screen.getByLabelText(/^Amount/), { target: { value: '1300.25' } })
      fireEvent.click(screen.getByRole('button', { name: 'Save changes' }))

      await waitFor(() => expect(patchBody).not.toBeNull())

      expect(patchBody).toEqual({ amount: '1300.25' })
      expect(typeof patchBody?.amount).toBe('string')
    })

    it('sends an explicit null only for a field the user actually cleared', async () => {
      mockPatchOk()
      renderDialog({ entry: DEBIT_ENTRY })

      fireEvent.change(screen.getByLabelText(/^Reference no/), { target: { value: '' } })
      fireEvent.click(screen.getByRole('button', { name: 'Save changes' }))

      await waitFor(() => expect(patchBody).not.toBeNull())

      expect(patchBody).toEqual({ reference_no: null })
    })

    it('sends no request at all when nothing changed', async () => {
      // No PATCH handler is registered, so any request would fail the test.
      const onOpenChange = vi.fn()
      renderDialog({ entry: DEBIT_ENTRY, onOpenChange })

      fireEvent.click(screen.getByRole('button', { name: 'Save changes' }))

      await waitFor(() => expect(onOpenChange).toHaveBeenCalledWith(false))
      expect(patchBody).toBeNull()
    })

    it('treats a re-typed equal amount as no change', async () => {
      const onOpenChange = vi.fn()
      renderDialog({ entry: DEBIT_ENTRY, onOpenChange })

      // "1250.5" is the same money as the stored "1250.50".
      fireEvent.change(screen.getByLabelText(/^Amount/), { target: { value: '1250.5' } })
      fireEvent.click(screen.getByRole('button', { name: 'Save changes' }))

      await waitFor(() => expect(onOpenChange).toHaveBeenCalledWith(false))
      expect(patchBody).toBeNull()
    })
  })

  describe('server errors', () => {
    it('shows a 422 about the amount inline on the amount field', async () => {
      const message = 'Amount must be greater than 0'
      server.use(
        http.patch(`${API_BASE}/petty-cash/:id`, () =>
          HttpResponse.json({ detail: message }, { status: 422 }),
        ),
      )
      renderDialog({ entry: DEBIT_ENTRY })

      const amount = screen.getByLabelText(/^Amount/)
      fireEvent.change(amount, { target: { value: '1300' } })
      fireEvent.click(screen.getByRole('button', { name: 'Save changes' }))

      const error = await screen.findByText(message)
      expect(error).toHaveAttribute('role', 'alert')
      expect(error.id).toBe('petty-cash-amount-error')
      await waitFor(() => expect(amount).toHaveAttribute('aria-invalid', 'true'))
    })

    it('renders a 422 validation array without printing [object Object]', async () => {
      server.use(
        http.patch(`${API_BASE}/petty-cash/:id`, () =>
          HttpResponse.json(
            {
              detail: [
                {
                  loc: ['body', 'category'],
                  msg: 'String should have at most 60 characters',
                  type: 'string_too_long',
                },
              ],
            },
            { status: 422 },
          ),
        ),
      )
      renderDialog({ entry: DEBIT_ENTRY })

      fireEvent.change(screen.getByLabelText(/^Category/), { target: { value: 'tolls' } })
      fireEvent.click(screen.getByRole('button', { name: 'Save changes' }))

      expect(
        await screen.findByText('category: String should have at most 60 characters'),
      ).toBeInTheDocument()
      expect(screen.queryByText(/\[object Object\]/)).not.toBeInTheDocument()
    })

    it('falls back to a form-level banner for an error with no obvious field', async () => {
      server.use(
        http.patch(`${API_BASE}/petty-cash/:id`, () =>
          HttpResponse.json({ detail: 'Entry belongs to another branch' }, { status: 403 }),
        ),
      )
      renderDialog({ entry: DEBIT_ENTRY })

      fireEvent.change(screen.getByLabelText(/^Category/), { target: { value: 'tolls' } })
      fireEvent.click(screen.getByRole('button', { name: 'Save changes' }))

      expect(await screen.findByText('Entry belongs to another branch')).toBeInTheDocument()
    })
  })
})
