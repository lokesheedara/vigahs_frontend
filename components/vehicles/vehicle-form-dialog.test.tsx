import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { fireEvent, screen, waitFor } from '@testing-library/react'
import { HttpResponse, http } from 'msw'

import { VehicleFormDialog } from '@/components/vehicles/vehicle-form-dialog'
import { API_BASE, server, useMockApi } from '@/src/test/msw/server'
import { renderWithQuery, signOut } from '@/src/test/render'
import { BIKE_TYPE, BRANCHES, VAN_TYPE, VEHICLE_FULL } from '@/src/test/fixtures/vehicles'

// NOTE: the branch control is a Base UI Select, which needs real pointer events
// to open and so can't be driven by `fireEvent` in jsdom. These tests therefore
// assert which roles get it, and drive every submit path through the native
// inputs (the vehicle type is a plain text input with suggestions). The create body's role difference — ROOT_ADMIN sends `branch_id`, a
// branch ADMIN omits it — is covered by `buildVehicleCreate` in patch.test.ts.

/** Body of the last PATCH the dialog sent, if any. */
let patchBody: Record<string, unknown> | null = null

function mockPatchOk() {
  server.use(
    http.patch(`${API_BASE}/vehicles/:id`, async ({ request }) => {
      patchBody = (await request.json()) as Record<string, unknown>
      // The server answers with the canonical record, which is what gets rendered.
      return HttpResponse.json({ ...VEHICLE_FULL, ...patchBody })
    }),
  )
}

function renderDialog(props: Partial<React.ComponentProps<typeof VehicleFormDialog>> = {}) {
  return renderWithQuery(
    <VehicleFormDialog
      open
      onOpenChange={() => {}}
      vehicleTypes={[BIKE_TYPE, VAN_TYPE]}
      showBranchSelector={false}
      branches={BRANCHES}
      {...props}
    />,
  )
}

describe('VehicleFormDialog', () => {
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
      expect(screen.getByRole('heading', { name: 'Register vehicle' })).toBeInTheDocument()
    })

    it('never shows a branch field to a branch ADMIN', () => {
      renderDialog({ showBranchSelector: false })

      expect(screen.queryByLabelText(/^Branch/)).not.toBeInTheDocument()
      // The rest of the form is identical.
      expect(screen.getByLabelText(/^Vehicle number/)).toBeInTheDocument()
      expect(screen.getByLabelText(/^Vehicle type/)).toBeInTheDocument()
    })

    it('blocks a ROOT_ADMIN from registering without a branch', async () => {
      renderDialog({ showBranchSelector: true })

      fireEvent.change(screen.getByLabelText(/^Vehicle number/), {
        target: { value: 'KA01AB1234' },
      })
      fireEvent.click(screen.getByRole('button', { name: 'Register vehicle' }))

      expect(
        await screen.findByText(/required when registering as root admin/i),
      ).toBeInTheDocument()
    })

    it('does not offer a branch field when editing, even for a ROOT_ADMIN', () => {
      // A vehicle's branch is fixed once it exists.
      renderDialog({ vehicle: VEHICLE_FULL, showBranchSelector: true })

      expect(screen.queryByLabelText(/^Branch/)).not.toBeInTheDocument()
      expect(screen.getByRole('heading', { name: 'Edit vehicle' })).toBeInTheDocument()
    })
  })

  describe('PATCH diff semantics', () => {
    it('sends only the field that changed and leaves the rest untouched', async () => {
      mockPatchOk()
      renderDialog({ vehicle: VEHICLE_FULL })

      // The form is seeded from the loaded vehicle…
      expect(screen.getByLabelText(/^Vehicle number/)).toHaveValue('KA01AB1234')
      expect(screen.getByLabelText('Make')).toHaveValue('Honda')
      expect(screen.getByLabelText(/^Vehicle type/)).toHaveValue('bike')
      expect(screen.getByLabelText(/^Monthly installment/)).toHaveValue('4500.50')
      expect(screen.getByLabelText(/^Loan remaining/)).toHaveValue('81009.00')
      expect(screen.getByLabelText(/^Insurer/)).toHaveValue('NTUC Income')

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
      renderDialog({ vehicle: VEHICLE_FULL })

      // The real-world edit: the loan balance went down.
      fireEvent.change(screen.getByLabelText(/^Loan remaining/), { target: { value: '76508.50' } })
      fireEvent.click(screen.getByRole('button', { name: 'Save changes' }))

      await waitFor(() => expect(patchBody).not.toBeNull())

      expect(patchBody).toEqual({ loan_remaining: '76508.50' })
      for (const field of [
        'make',
        'model',
        'purchase_date',
        'monthly_installment',
        'insurer',
        'season_parking',
        'last_inspection_date',
        'notes',
        'registration_number',
        'vehicle_type_name',
        'is_active',
      ]) {
        expect(patchBody).not.toHaveProperty(field)
      }
    })

    it('sends an explicit null only for a field the user actually cleared', async () => {
      mockPatchOk()
      renderDialog({ vehicle: VEHICLE_FULL })

      fireEvent.change(screen.getByLabelText('Notes'), { target: { value: '' } })
      fireEvent.click(screen.getByRole('button', { name: 'Save changes' }))

      await waitFor(() => expect(patchBody).not.toBeNull())

      expect(patchBody).toEqual({ notes: null })
    })

    it('keeps the monthly installment a string so the decimal round-trips unchanged', async () => {
      mockPatchOk()
      renderDialog({ vehicle: VEHICLE_FULL })

      fireEvent.change(screen.getByLabelText(/^Monthly installment/), { target: { value: '5000.25' } })
      fireEvent.click(screen.getByRole('button', { name: 'Save changes' }))

      await waitFor(() => expect(patchBody).not.toBeNull())

      expect(patchBody).toEqual({ monthly_installment: '5000.25' })
      expect(typeof patchBody?.monthly_installment).toBe('string')
    })

    it('sends a typed-in vehicle type by name', async () => {
      mockPatchOk()
      renderDialog({ vehicle: VEHICLE_FULL })

      fireEvent.change(screen.getByLabelText(/^Vehicle type/), { target: { value: 'Box van' } })
      fireEvent.click(screen.getByRole('button', { name: 'Save changes' }))

      await waitFor(() => expect(patchBody).not.toBeNull())
      expect(patchBody).toEqual({ vehicle_type_name: 'Box van' })
    })

    it('hides the season parking details until season parking is ticked', () => {
      renderDialog()

      expect(screen.queryByLabelText(/^Season parking location/)).not.toBeInTheDocument()
      fireEvent.click(screen.getByRole('checkbox', { name: 'Has season parking' }))
      expect(screen.getByLabelText(/^Season parking location/)).toBeInTheDocument()
    })

    it('sends no request at all when nothing changed', async () => {
      // No PATCH handler is registered, so any request would fail the test.
      const onOpenChange = vi.fn()
      renderDialog({ vehicle: VEHICLE_FULL, onOpenChange })

      fireEvent.click(screen.getByRole('button', { name: 'Save changes' }))

      await waitFor(() => expect(onOpenChange).toHaveBeenCalledWith(false))
      expect(patchBody).toBeNull()
    })

    it('rejects an installment with more than two decimal places before sending', async () => {
      renderDialog({ vehicle: VEHICLE_FULL })

      fireEvent.change(screen.getByLabelText(/^Monthly installment/), { target: { value: '10.999' } })
      fireEvent.click(screen.getByRole('button', { name: 'Save changes' }))

      expect(await screen.findByText(/up to 2 decimal places/i)).toBeInTheDocument()
      expect(patchBody).toBeNull()
    })

  })

  describe('server errors', () => {
    const DUPLICATE_MESSAGE =
      "A vehicle with number 'KA05ZZ9999' is already registered"

    it('shows a 409 duplicate vehicle number inline on the number field', async () => {
      server.use(
        http.patch(`${API_BASE}/vehicles/:id`, () =>
          HttpResponse.json({ detail: DUPLICATE_MESSAGE }, { status: 409 }),
        ),
      )
      renderDialog({ vehicle: VEHICLE_FULL })

      const registration = screen.getByLabelText(/^Vehicle number/)
      fireEvent.change(registration, { target: { value: 'KA05ZZ9999' } })
      fireEvent.click(screen.getByRole('button', { name: 'Save changes' }))

      // The server's own message, on the offending field — not just a toast.
      const error = await screen.findByText(DUPLICATE_MESSAGE)
      expect(error).toHaveAttribute('role', 'alert')
      expect(error.id).toBe('vehicle-registration-error')
      await waitFor(() => expect(registration).toHaveAttribute('aria-invalid', 'true'))
    })

    it('renders a 422 validation array without printing [object Object]', async () => {
      server.use(
        http.patch(`${API_BASE}/vehicles/:id`, () =>
          HttpResponse.json(
            {
              detail: [
                {
                  loc: ['body', 'monthly_installment'],
                  msg: 'Input should be greater than or equal to 0',
                  type: 'greater_than_equal',
                },
              ],
            },
            { status: 422 },
          ),
        ),
      )
      renderDialog({ vehicle: VEHICLE_FULL })

      fireEvent.change(screen.getByLabelText('Make'), { target: { value: 'Bajaj' } })
      fireEvent.click(screen.getByRole('button', { name: 'Save changes' }))

      expect(
        await screen.findByText("Monthly installment can't be negative"),
      ).toBeInTheDocument()
      expect(screen.queryByText(/\[object Object\]/)).not.toBeInTheDocument()
    })

    it('shows a 422 about an inactive vehicle type on the type field', async () => {
      const message = 'Vehicle type is inactive or does not exist'
      server.use(
        http.patch(`${API_BASE}/vehicles/:id`, () =>
          HttpResponse.json({ detail: message }, { status: 422 }),
        ),
      )
      renderDialog({ vehicle: VEHICLE_FULL })

      fireEvent.change(screen.getByLabelText('Make'), { target: { value: 'Bajaj' } })
      fireEvent.click(screen.getByRole('button', { name: 'Save changes' }))

      const error = await screen.findByText(message)
      expect(error.id).toBe('vehicle-type-error')
    })

    it('falls back to a form-level banner for an error with no obvious field', async () => {
      server.use(
        http.patch(`${API_BASE}/vehicles/:id`, () =>
          HttpResponse.json({ detail: 'Vehicle belongs to another branch' }, { status: 403 }),
        ),
      )
      renderDialog({ vehicle: VEHICLE_FULL })

      fireEvent.change(screen.getByLabelText('Make'), { target: { value: 'Bajaj' } })
      fireEvent.click(screen.getByRole('button', { name: 'Save changes' }))

      expect(await screen.findByText('Vehicle belongs to another branch')).toBeInTheDocument()
    })
  })
})
