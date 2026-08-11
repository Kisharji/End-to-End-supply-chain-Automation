import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import DashboardPage from '@/features/dashboard/components/DashboardPage'
import api from '@/lib/api'

vi.mock('@/lib/api', () => ({
  default: {
    get: vi.fn(),
    post: vi.fn(),
  },
}))

vi.mock('@/features/dashboard/components/NetworkMap', () => ({
  NetworkMap: () => <div data-testid="network-map" />,
}))
vi.mock('@/features/dashboard/components/SupplierMonitoringTable', () => ({
  SupplierMonitoringTable: () => <div data-testid="supplier-table" />,
}))
vi.mock('@/features/dashboard/components/RfidProductBarChart', () => ({
  RfidProductBarChart: () => <div data-testid="rfid-chart" />,
}))
vi.mock('@/features/dashboard/components/ThroughputChart', () => ({
  ThroughputChart: () => <div data-testid="throughput-chart" />,
}))
vi.mock('@/features/dashboard/components/OrderStatusChart', () => ({
  OrderStatusChart: () => <div data-testid="orderstatus-chart" />,
}))
vi.mock('@/features/dashboard/components/RfidLogFeed', () => ({
  RfidLogFeed: () => <div data-testid="rfid-logfeed" />,
}))
vi.mock('@/features/dashboard/components/AgentStatusPanel', () => ({
  AgentStatusPanel: () => <div data-testid="agent-panel" />,
}))
vi.mock('@/features/dashboard/components/RfidHeatmap', () => ({
  RfidHeatmap: () => <div data-testid="rfid-heatmap" />,
}))
vi.mock('@/features/dashboard/components/WarehouseHealthTable', () => ({
  WarehouseHealthTable: () => <div data-testid="warehouse-health" />,
}))
vi.mock('@/features/dashboard/components/AlertsTable', () => ({
  AlertsTable: () => <div data-testid="alerts-table" />,
}))

const mockedGet = vi.mocked(api.get)

describe('DashboardPage', () => {
  beforeEach(() => {
    mockedGet.mockReset()
    mockedGet.mockImplementation((url: string) => {
      if (url === '/dashboard/summary') {
        return Promise.resolve({
          data: {
            total_orders: 123,
            revenue_today: 450000,
            fill_rate: 92,
            total_active_alerts: 2,
            total_shipments_in_transit: 35,
            total_inventory_items: 12400,
            total_routes: 12,
            total_vehicles: 46,
            inventory_health: [],
            recent_alerts: [],
            order_status_distribution: [],
            rfid_heatmap_data: [],
          },
        })
      }

      return Promise.resolve({ data: {} })
    })
  })

  it('renders dashboard header and loads stats', async () => {
    render(<DashboardPage />)

    expect(screen.getByText('Fulfillment Network Overview')).toBeInTheDocument()

    await waitFor(() => {
      expect(screen.getByText('Total Orders')).toBeInTheDocument()
      expect(screen.getByText('₹4.50 L')).toBeInTheDocument()
    })
  })

  it('toggles auto refresh button', async () => {
    render(<DashboardPage />)
    const user = userEvent.setup()

    const button = await screen.findByRole('button', { name: /Auto-Update ON/i })
    await user.click(button)

    await waitFor(() => {
      expect(screen.getByRole('button', { name: /Auto-Update OFF/i })).toBeInTheDocument()
    })
  })
})
