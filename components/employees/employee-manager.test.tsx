import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { fireEvent, screen, within } from '@testing-library/react'
import { HttpResponse, http } from 'msw'

import { EmployeeManager } from '@/components/employees/employee-manager'
import { API_BASE, useMockApi } from '@/src/test/msw/server'
import { renderWithQuery, signInAs, signOut, currentTestUser } from '@/src/test/render'
import { BRANCHES, CREW } from '@/src/test/fixtures/employees'
import { useBranchScopeStore } from '@/src/stores/branch-scope-store'

/** Query strings of every employee-list request, in order. */
let listRequests: URLSearchParams[] = []

const handlers = [
  http.get(`${API_BASE}/auth/me`, () => HttpResponse.json(currentTestUser())),
  http.get(`${API_BASE}/branches`, () => HttpResponse.json(BRANCHES)),
  http.get(`${API_BASE}/employees/`, ({ request }) => {
    listRequests.push(new URL(request.url).searchParams)
    return HttpResponse.json(CREW)
  }),
]

function groupHeaderNames() {
  return screen
    .getAllByRole('row')
    .filter((row) => row.querySelectorAll('td').length === 1)
    .map((row) => row.textContent)
}

describe('EmployeeManager', () => {
  useMockApi(...handlers)

  beforeEach(() => {
    listRequests = []
  })

  afterEach(() => {
    signOut()
    useBranchScopeStore.getState().clear()
  })

  it('groups the register under nationality header rows with counts and running numbers', async () => {
    signInAs('ROOT_ADMIN')
    renderWithQuery(<EmployeeManager />)

    expect(await screen.findByText('JINGGA BIN EYAI')).toBeInTheDocument()

    expect(groupHeaderNames()).toEqual(['BANGLADESHI1', 'INDIAN2', 'MALAYSIAN1'])

    const bodyRows = screen.getAllByRole('row').filter((row) => row.querySelectorAll('td').length > 1)
    expect(bodyRows.map((row) => within(row).getAllByRole('cell')[0].textContent)).toEqual([
      '1',
      '2',
      '3',
      '4',
    ])
  })

  it('shows the figure strip with expiring and expired documents', async () => {
    signInAs('ROOT_ADMIN')
    renderWithQuery(<EmployeeManager />)
    await screen.findByText('JINGGA BIN EYAI')

    const figure = (label: string) => screen.getByText(label).closest('div') as HTMLElement
    expect(within(figure('Headcount')).getByText('4')).toBeInTheDocument()
    expect(within(figure('Nationalities')).getByText('3')).toBeInTheDocument()
    expect(within(figure('Expiring in 60 days')).getByText('1')).toBeInTheDocument()
    expect(within(figure('Expired documents')).getByText('1')).toBeInTheDocument()
  })

  it('marks expired and soon-expiring dates and ticks trainings', async () => {
    signInAs('ROOT_ADMIN')
    const { container } = renderWithQuery(<EmployeeManager />)
    await screen.findByText('JINGGA BIN EYAI')

    expect(container.querySelectorAll('[data-expiry="expired"]')).toHaveLength(1)
    expect(container.querySelectorAll('[data-expiry="soon"]')).toHaveLength(1)
    expect(screen.getAllByLabelText('WAH: held')).toHaveLength(1)
    expect(screen.getByText(/Expires in 23 days/)).toBeInTheDocument()
  })

  it('searches by FIN number', async () => {
    signInAs('ROOT_ADMIN')
    renderWithQuery(<EmployeeManager />)
    await screen.findByText('JINGGA BIN EYAI')

    fireEvent.change(screen.getByLabelText('Search crew'), { target: { value: 'g6940' } })

    expect(screen.queryByText('JINGGA BIN EYAI')).not.toBeInTheDocument()
    expect(screen.getByText('ANKATHI THIRUPATHI')).toBeInTheDocument()
    expect(groupHeaderNames()).toEqual(['INDIAN1'])
  })

  it('narrows to workers with expiring documents', async () => {
    signInAs('ROOT_ADMIN')
    renderWithQuery(<EmployeeManager />)
    await screen.findByText('JINGGA BIN EYAI')

    fireEvent.click(screen.getByRole('radio', { name: 'Expiring soon' }))

    expect(screen.getByText('ANKATHI THIRUPATHI')).toBeInTheDocument()
    expect(screen.queryByText('ANANDHAN KASINATHAN')).not.toBeInTheDocument()
  })

  it('shows an empty state when nothing matches', async () => {
    signInAs('ROOT_ADMIN')
    renderWithQuery(<EmployeeManager />)
    await screen.findByText('JINGGA BIN EYAI')

    fireEvent.change(screen.getByLabelText('Search crew'), { target: { value: 'zzzz' } })

    expect(screen.getByText('No workers match')).toBeInTheDocument()
  })

  it('hides a column group when its toggle is switched off', async () => {
    signInAs('ROOT_ADMIN')
    renderWithQuery(<EmployeeManager />)
    await screen.findByText('JINGGA BIN EYAI')
    expect(screen.getByRole('columnheader', { name: 'Passport No' })).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: 'Passport' }))

    expect(screen.queryByRole('columnheader', { name: 'Passport No' })).not.toBeInTheDocument()
    expect(screen.getByRole('columnheader', { name: 'FIN No' })).toBeInTheDocument()
  })

  it('offers the branch filter to a root admin on the company view', async () => {
    signInAs('ROOT_ADMIN')
    renderWithQuery(<EmployeeManager />)
    await screen.findByText('JINGGA BIN EYAI')

    expect(screen.getByLabelText('Filter by branch')).toBeInTheDocument()
    expect(listRequests[0].get('branch_id')).toBeNull()
  })

  it('locks a branch admin to their branch and hides the branch filter', async () => {
    signInAs('ADMIN')
    renderWithQuery(<EmployeeManager />)
    await screen.findByText('JINGGA BIN EYAI')

    expect(screen.queryByLabelText('Filter by branch')).not.toBeInTheDocument()
    expect(listRequests[0].get('branch_id')).toBe('branch-1')
  })

  it('scopes a root admin who is viewing as a branch', async () => {
    const root = signInAs('ROOT_ADMIN')
    useBranchScopeStore.getState().viewAs(root.id, 'branch-2')
    renderWithQuery(<EmployeeManager />)
    await screen.findByText('JINGGA BIN EYAI')

    expect(screen.queryByLabelText('Filter by branch')).not.toBeInTheDocument()
    expect(listRequests[0].get('branch_id')).toBe('branch-2')
  })
})
