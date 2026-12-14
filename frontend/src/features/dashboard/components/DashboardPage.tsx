import { useState, useEffect, useCallback } from 'react'
import { RefreshCw, Check, ShoppingCart, IndianRupee, Activity, AlertTriangle, Truck, Package, Route, Car, ChevronDown } from 'lucide-react'
import { AlertsTable } from './AlertsTable'
import { WarehouseHealthTable } from './WarehouseHealthTable'
import { SupplierMonitoringTable } from './SupplierMonitoringTable'
import { ErrorBoundary } from '@/components/ErrorBoundary'
import { LoadingSkeleton } from '@/components/common/LoadingSkeleton'
import { RfidProductBarChart } from './RfidProductBarChart'
import { NetworkMap } from './NetworkMap'
import { ThroughputChart } from './ThroughputChart'
import { OrderStatusChart } from './OrderStatusChart'
import { RfidLogFeed } from './RfidLogFeed'
import { AgentStatusPanel } from './AgentStatusPanel'
import { RfidHeatmap } from './RfidHeatmap'
import api from '@/lib/api'
import type { DashboardSummary } from '@/types/dashboard'

const TIME_RANGES = ['Last 1h', 'Last 6h', 'Last 24h', 'Last 7d', 'Last 30d']

function MetricCell({
  label, value, sub, icon: Icon, valueColor,
}: {
  label: string; value: string; sub?: string; icon?: React.ElementType; valueColor?: string
}) {
  return (
    <div className="stat-tile">
      <div className="flex items-center justify-between gap-2">
        <span className="stat-label truncate">{label}</span>
        {Icon && <Icon size={14} aria-hidden="true" style={{ color: 'var(--color-text-disabled)', flexShrink: 0 }} />}
      </div>
      <div
        className="stat-value"
        style={{
          fontSize: 22,
          color: valueColor || 'var(--color-text-primary)',
        }}
      >
        {value}
      </div>
      {sub && (
        <div className="truncate" style={{ fontSize: 11, color: 'var(--color-text-muted)' }}>{sub}</div>
      )}
    </div>
  )
}

export default function DashboardPage() {
  const [timeRange, setTimeRange] = useState('Last 24h')
  const [data, setData] = useState<DashboardSummary | null>(null)
  const [loading, setLoading] = useState(true)
  const [autoRefresh, setAutoRefresh] = useState(true)

  const fetchDashboardData = useCallback(async () => {
    try {
      const response = await api.get<DashboardSummary>('/dashboard/summary')
      setData(response.data)
    } catch (err) {
      console.error('Failed to fetch dashboard summary', err)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchDashboardData()
    if (!autoRefresh) return
    const interval = setInterval(fetchDashboardData, 5000)
    return () => clearInterval(interval)
  }, [fetchDashboardData, autoRefresh])

  const fmt = (val: number) => {
    if (val >= 10000000) return `₹${(val / 10000000).toFixed(2)} Cr`
    if (val >= 100000) return `₹${(val / 100000).toFixed(2)} L`
    return `₹${val.toLocaleString('en-IN')}`
  }

  const row1 = data ? [
    { label: 'Total Orders', value: (data.total_orders ?? 0).toLocaleString('en-IN'), icon: ShoppingCart },
    { label: 'Revenue (Est)', value: fmt(data.revenue_today ?? 0), icon: IndianRupee },
    { label: 'Fill Rate', value: `${data.fill_rate ?? 0}%`, icon: Activity, valueColor: 'var(--color-status-ok)' },
    { label: 'Active Alerts', value: String(data.total_active_alerts ?? 0), icon: AlertTriangle, valueColor: (data.total_active_alerts ?? 0) > 0 ? 'var(--color-status-error)' : undefined },
    { label: 'In Transit', value: (data.total_shipments_in_transit ?? 0).toLocaleString('en-IN'), icon: Truck },
    { label: 'Inventory Items', value: (data.total_inventory_items ?? 0).toLocaleString('en-IN'), icon: Package },
    { label: 'Active Routes', value: (data.total_routes ?? 0).toLocaleString('en-IN'), icon: Route },
    { label: 'Active Vehicles', value: (data.total_vehicles ?? 0).toLocaleString('en-IN'), icon: Car },
  ] : []

  return (
    <ErrorBoundary>
      <div className="flex flex-col gap-4">
        {/* Toolbar */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 style={{ fontSize: 18, fontWeight: 600, color: 'var(--color-text-primary)', letterSpacing: '-0.01em' }}>
              Fulfillment Network Overview
            </h1>
            <p style={{ fontSize: 12, color: 'var(--color-text-muted)', marginTop: 2 }}>
              5 warehouses · India · {loading && !data ? 'Syncing telemetry…' : 'Live telemetry'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setAutoRefresh(!autoRefresh)}
              aria-pressed={autoRefresh}
              className={`btn ${autoRefresh ? 'btn-primary' : 'btn-default'}`}
              style={{ padding: '5px 12px', minHeight: 32, fontSize: 12 }}
            >
              {autoRefresh && <Check size={13} aria-hidden="true" />}
              {autoRefresh ? 'Live · 5s' : 'Paused'}
            </button>

            <div className="relative">
              <label htmlFor="dashboard-timerange" className="sr-only">Time range</label>
              <select
                id="dashboard-timerange"
                value={timeRange}
                onChange={(e) => setTimeRange(e.target.value)}
                className="control-select"
                style={{
                  width: 'auto',
                  padding: '5px 28px 5px 10px',
                  fontSize: 12,
                  minHeight: 32,
                  appearance: 'none',
                  background: 'var(--color-bg-primary)',
                }}
              >
                {TIME_RANGES.map((r) => <option key={r} value={r}>{r}</option>)}
              </select>
              <ChevronDown
                size={13}
                aria-hidden="true"
                style={{
                  position: 'absolute',
                  right: 9,
                  top: '50%',
                  transform: 'translateY(-50%)',
                  color: 'var(--color-text-muted)',
                  pointerEvents: 'none',
                }}
              />
            </div>

            <button
              type="button"
              onClick={fetchDashboardData}
              className="btn btn-default"
              style={{ padding: '5px 12px', minHeight: 32, fontSize: 12 }}
            >
              <RefreshCw size={13} aria-hidden="true" className={loading ? 'animate-spin' : ''} />
              Refresh
            </button>
          </div>
        </div>

        {/* Loading skeleton on initial mount */}
        {loading && !data ? (
          <LoadingSkeleton variant="dashboard" />
        ) : (
          <>
            {/* KPI Strip */}
            {data && (
              <div className="grid grid-cols-2 sm:grid-cols-4 xl:grid-cols-8 gap-3">
                {row1.map((m) => (
                  <MetricCell key={m.label} {...m} />
                ))}
              </div>
            )}

            {/* Main 2-column operational grid */}
            <div className="grid grid-cols-1 xl:grid-cols-3 gap-4 items-start">
              <div className="flex flex-col gap-4 xl:col-span-2 min-w-0">
                <NetworkMap />
                <WarehouseHealthTable inventory_health={data?.inventory_health} />
                <SupplierMonitoringTable />
                <ErrorBoundary>
                  <RfidProductBarChart />
                </ErrorBoundary>
              </div>

              <div className="flex flex-col gap-4 min-w-0">
                <AlertsTable alerts={data?.recent_alerts ?? []} />
                <AgentStatusPanel />
                <RfidLogFeed />
              </div>
            </div>

            {/* Throughput & Order Status */}
            <div className="grid grid-cols-1 xl:grid-cols-3 gap-4">
              <div className="xl:col-span-2 min-w-0">
                <ThroughputChart timeRange={timeRange} />
              </div>
              <div className="min-w-0">
                <OrderStatusChart distribution={data?.order_status_distribution} />
              </div>
            </div>

            {/* RFID Heatmap */}
            <RfidHeatmap data={data?.rfid_heatmap_data} />
          </>
        )}
      </div>
    </ErrorBoundary>
  )
}
