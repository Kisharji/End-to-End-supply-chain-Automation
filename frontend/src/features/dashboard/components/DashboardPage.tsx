import { useState, useEffect, useCallback } from 'react'
import { RefreshCw, Check, ShoppingCart, IndianRupee, Activity, AlertTriangle, Truck, Package, Route, Car, ChevronDown } from 'lucide-react'
import { AlertsTable } from './AlertsTable'
import { WarehouseHealthTable } from './WarehouseHealthTable'
import { SupplierMonitoringTable } from './SupplierMonitoringTable'
import { ErrorBoundary } from '@/components/ErrorBoundary'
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

/* ─── Compact Metric Cell ─────────────────────────────────────── */
function MetricCell({
  label, value, sub, icon: Icon, valueColor,
}: {
  label: string; value: string; sub?: string; icon?: React.ElementType; valueColor?: string
}) {
  return (
    <div style={{
      background: 'var(--color-bg-primary)',
      borderRight: '1px solid var(--color-border-subtle)',
      padding: '24px 24px',
      display: 'flex',
      flexDirection: 'column',
      gap: 10,
      minWidth: 0,
    }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <span style={{ fontSize: 11, fontWeight: 700, color: 'var(--color-text-muted)', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
          {label}
        </span>
        {Icon && <Icon size={15} style={{ color: 'var(--color-text-disabled)', flexShrink: 0 }} />}
      </div>
      <div style={{ fontSize: 34, fontWeight: 700, color: valueColor || 'var(--color-text-primary)', fontVariantNumeric: 'tabular-nums', lineHeight: 1, letterSpacing: '-0.02em' }}>
        {value}
      </div>
      {sub && (
        <div style={{ fontSize: 11, color: 'var(--color-text-muted)' }}>{sub}</div>
      )}
    </div>
  )
}

/* ─── Dashboard ────────────────────────────────────────────────── */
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
    if (val >= 10000000) return `₹${(val / 10000000).toFixed(1)}Cr`
    if (val >= 100000)   return `₹${(val / 100000).toFixed(1)}L`
    return `₹${val.toLocaleString('en-IN')}`
  }

  /* Metric rows */
  const row1 = data ? [
    { label: 'Total Orders',       value: (data.total_orders ?? 0).toLocaleString(),           icon: ShoppingCart },
    { label: 'Revenue (Est)',       value: fmt(data.revenue_today ?? 0),                        icon: IndianRupee },
    { label: 'Fill Rate',           value: `${data.fill_rate ?? 0}%`,                           icon: Activity,  valueColor: 'var(--color-status-ok)' },
    { label: 'Active Alerts',       value: String(data.total_active_alerts ?? 0),               icon: AlertTriangle, valueColor: (data.total_active_alerts ?? 0) > 0 ? 'var(--color-status-error)' : undefined },
    { label: 'In Transit',          value: (data.total_shipments_in_transit ?? 0).toLocaleString(), icon: Truck },
    { label: 'Inventory Items',     value: (data.total_inventory_items ?? 0).toLocaleString(),  icon: Package },
    { label: 'Active Routes',       value: (data.total_routes ?? 0).toLocaleString(),           icon: Route },
    { label: 'Active Vehicles',     value: (data.total_vehicles ?? 0).toLocaleString(),         icon: Car },
  ] : []

  return (
    <ErrorBoundary>
      {/* ── Root: full-width, no padding, stacked rows ── */}
      <div style={{ width: '100%', display: 'flex', flexDirection: 'column' }}>

        {/* ── Row 1: Toolbar ── */}
        <div style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '14px 20px',
          borderBottom: '1px solid var(--color-border-subtle)',
          background: 'var(--color-bg-canvas)',
          flexShrink: 0,
        }}>
          <div>
            <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--color-text-primary)', letterSpacing: '-0.01em' }}>
              Fulfillment Network Overview
            </div>
            <div style={{ fontSize: 11, color: 'var(--color-text-muted)', marginTop: 2 }}>
              5 warehouses · India · {loading ? 'Loading…' : 'Live telemetry'}
            </div>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <button
              onClick={() => setAutoRefresh(!autoRefresh)}
              style={{
                display: 'flex', alignItems: 'center', gap: 4,
                padding: '4px 10px', fontSize: 11, fontWeight: 500,
                background: autoRefresh ? 'var(--color-accent-primary)' : 'var(--color-bg-secondary)',
                color: autoRefresh ? '#fff' : 'var(--color-text-secondary)',
                border: '1px solid var(--color-border-default)',
                borderRadius: 3, cursor: 'pointer',
              }}
            >
              {autoRefresh && <Check size={11} />}
              {autoRefresh ? 'Live · 5s' : 'Paused'}
            </button>
            <div style={{ position: 'relative' }}>
              <select
                value={timeRange}
                onChange={(e) => setTimeRange(e.target.value)}
                style={{
                  appearance: 'none', padding: '4px 26px 4px 10px',
                  borderRadius: 3, background: 'var(--color-bg-secondary)',
                  border: '1px solid var(--color-border-default)',
                  color: 'var(--color-text-primary)', fontSize: 11, fontWeight: 500,
                  cursor: 'pointer', outline: 'none',
                }}
              >
                {TIME_RANGES.map((r) => <option key={r} value={r}>{r}</option>)}
              </select>
              <ChevronDown size={11} style={{ position: 'absolute', right: 8, top: '50%', transform: 'translateY(-50%)', color: 'var(--color-text-muted)', pointerEvents: 'none' }} />
            </div>
            <button
              onClick={fetchDashboardData}
              style={{
                display: 'flex', alignItems: 'center', gap: 4,
                padding: '4px 10px', fontSize: 11, fontWeight: 500,
                background: 'var(--color-bg-secondary)',
                border: '1px solid var(--color-border-default)',
                color: 'var(--color-text-secondary)',
                borderRadius: 3, cursor: 'pointer',
              }}
            >
              <RefreshCw size={11} className={loading ? 'animate-spin' : ''} />
              Refresh
            </button>
          </div>
        </div>

        {/* ── Row 2: KPI Strip (8 cells, equal width) ── */}
        {data && (
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(8, minmax(0, 1fr))',
            borderBottom: '1px solid var(--color-border-subtle)',
          }}>
            {row1.map((m, i) => (
              <MetricCell key={i} {...m} />
            ))}
          </div>
        )}

        {/* ── Row 3: Main 2-column body ── */}
        <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 2fr) minmax(0, 1fr)', borderBottom: '1px solid var(--color-border-subtle)' }}>

          {/* Left column */}
          <div style={{ display: 'flex', flexDirection: 'column', borderRight: '1px solid var(--color-border-subtle)' }}>
            <NetworkMap />
            <div style={{ borderTop: '1px solid var(--color-border-subtle)' }}>
              <WarehouseHealthTable inventory_health={data?.inventory_health} />
            </div>
            <div style={{ borderTop: '1px solid var(--color-border-subtle)' }}>
              <SupplierMonitoringTable />
            </div>
            <div style={{ borderTop: '1px solid var(--color-border-subtle)' }}>
              <ErrorBoundary>
                <RfidProductBarChart />
              </ErrorBoundary>
            </div>
          </div>

          {/* Right column */}
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            <AlertsTable alerts={data?.recent_alerts ?? []} />
            <div style={{ borderTop: '1px solid var(--color-border-subtle)' }}>
              <AgentStatusPanel />
            </div>
            <div style={{ borderTop: '1px solid var(--color-border-subtle)' }}>
              <RfidLogFeed />
            </div>
          </div>
        </div>

        {/* ── Row 4: Charts ── */}
        <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 2fr) minmax(0, 1fr)', borderBottom: '1px solid var(--color-border-subtle)' }}>
          <div style={{ borderRight: '1px solid var(--color-border-subtle)' }}>
            <ThroughputChart timeRange={timeRange} />
          </div>
          <OrderStatusChart distribution={data?.order_status_distribution} />
        </div>

        {/* ── Row 5: RFID Heatmap ── */}
        <RfidHeatmap data={data?.rfid_heatmap_data} />

      </div>
    </ErrorBoundary>
  )
}
