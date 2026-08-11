import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { Sidebar } from '@/components/layout/Sidebar'

describe('Sidebar', () => {
  it('renders all nav sections and links', () => {
    render(
      <MemoryRouter initialEntries={['/dashboard']}>
        <Sidebar />
      </MemoryRouter>,
    )

    expect(screen.getByText('Overview')).toBeInTheDocument()
    expect(screen.getByText('Operations')).toBeInTheDocument()
    expect(screen.getByText('Intelligence')).toBeInTheDocument()
    expect(screen.getByText('Simulation')).toBeInTheDocument()
    expect(screen.getByText('Analytics')).toBeInTheDocument()

    expect(screen.getByText('Dashboard')).toBeInTheDocument()
    expect(screen.getByText('Inventory')).toBeInTheDocument()
    expect(screen.getByText('AI Agents')).toBeInTheDocument()
    expect(screen.getByText('Scenarios')).toBeInTheDocument()
    expect(screen.getByText('Settings')).toBeInTheDocument()
  })

  it('highlights the active link based on current path', () => {
    render(
      <MemoryRouter initialEntries={['/inventory']}>
        <Sidebar />
      </MemoryRouter>,
    )

    const inventoryLink = screen.getByText('Inventory')
    expect(inventoryLink).toBeInTheDocument()
    expect(inventoryLink.closest('div')).toHaveStyle({ fontWeight: '600' })
  })
})
