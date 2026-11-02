import { describe, expect, it, vi } from 'vitest'
import { fireEvent, render, screen } from '@testing-library/react'

import { CommandList } from './command-list'
import type { CommandGroup } from './command-filter'

const GROUPS: CommandGroup[] = [
  {
    id: 'nav',
    heading: 'Go to',
    items: [
      { id: 'dashboard', label: 'Dashboard' },
      { id: 'vehicles', label: 'Vehicles' },
    ],
  },
  { id: 'create', heading: 'Quick actions', items: [{ id: 'upload', label: 'Upload invoice' }] },
]

function setup(initialActiveId?: string) {
  const onSelect = vi.fn()
  render(<CommandList groups={GROUPS} onSelect={onSelect} label="Search" initialActiveId={initialActiveId} />)
  return { onSelect, input: screen.getByRole('combobox', { name: 'Search' }) }
}

const selectedLabel = () => screen.getByRole('option', { selected: true }).textContent

describe('CommandList', () => {
  it('lists every option under its group heading', () => {
    setup()
    expect(screen.getAllByRole('option')).toHaveLength(3)
    expect(screen.getByRole('group', { name: 'Quick actions' })).toHaveTextContent('Upload invoice')
  })

  it('moves the active option with the arrow keys, wrapping, and runs it on Enter', () => {
    const { onSelect, input } = setup()
    expect(selectedLabel()).toBe('Dashboard')

    fireEvent.keyDown(input, { key: 'ArrowDown' })
    expect(selectedLabel()).toBe('Vehicles')
    expect(input).toHaveAttribute('aria-activedescendant', screen.getByRole('option', { selected: true }).id)

    fireEvent.keyDown(input, { key: 'ArrowUp' })
    fireEvent.keyDown(input, { key: 'ArrowUp' })
    expect(selectedLabel()).toBe('Upload invoice')

    fireEvent.keyDown(input, { key: 'Enter' })
    expect(onSelect).toHaveBeenCalledWith(GROUPS[1].items[0])
  })

  it('filters as you type and resets to the best match', () => {
    const { onSelect, input } = setup('vehicles')
    expect(selectedLabel()).toBe('Vehicles')

    fireEvent.change(input, { target: { value: 'up' } })
    expect(screen.getAllByRole('option')).toHaveLength(1)
    fireEvent.keyDown(input, { key: 'Enter' })
    expect(onSelect).toHaveBeenCalledWith(GROUPS[1].items[0])
  })

  it('says so when nothing matches, and Enter does nothing', () => {
    const { onSelect, input } = setup()
    fireEvent.change(input, { target: { value: 'nothing here' } })
    expect(screen.getByText('No matches')).toBeInTheDocument()
    fireEvent.keyDown(input, { key: 'Enter' })
    expect(onSelect).not.toHaveBeenCalled()
  })

  it('runs an option on click', () => {
    const { onSelect } = setup()
    fireEvent.click(screen.getByRole('option', { name: /Vehicles/ }))
    expect(onSelect).toHaveBeenCalledWith(GROUPS[0].items[1])
  })
})
