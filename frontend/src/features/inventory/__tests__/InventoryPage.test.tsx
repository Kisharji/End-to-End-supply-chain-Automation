import { render, screen, waitFor, within } from '@testing-library/react'
import InventoryPage from '@/features/inventory/components/InventoryPage'
import api from '@/lib/api'

vi.mock('@/lib/api', () => ({
  default: {
    get: vi.fn(),
  },
}))

describe('InventoryPage', () => {
  beforeEach(() => {
    const mockedGet = vi.mocked(api.get)
    mockedGet.mockResolvedValue({
      data: {
        items: [
          {
            id: '1',
            warehouse: 'Mumbai',
            sku: 'SKU-001',
            product: 'Product A',
            category: 'Electronics',
            onHand: 210,
            reserved: 30,
            safetyStock: 150,
            utilPct: 75,
            status: 'healthy',
          },
        ],
        total: 1,
        critical_count: 0,
        warning_count: 0,
        healthy_count: 1,
        total_on_hand: 210,
      },
    })
  })

  it('renders inventory header and summary tiles', async () => {
    render(<InventoryPage />)

    expect(screen.getByText('Inventory Management')).toBeInTheDocument()
    expect(screen.getByText('Real-time stock levels across 5 warehouses · Safety stock monitoring')).toBeInTheDocument()

    await waitFor(() => {
      const totalSkusCard = screen.getByText('Total SKUs').closest('.stat-tile')
      const totalOnHandCard = screen.getByText('Total On-Hand').closest('.stat-tile')
      const healthyCard = screen.getByText('Healthy').closest('.stat-tile')

      expect(totalSkusCard).toBeInTheDocument()
      expect(totalOnHandCard).toBeInTheDocument()
      expect(healthyCard).toBeInTheDocument()
      expect(within(totalSkusCard!).getByText('1')).toBeInTheDocument()
      expect(within(totalOnHandCard!).getByText('210')).toBeInTheDocument()
      expect(within(healthyCard!).getByText('1')).toBeInTheDocument()
    })
  })
})
