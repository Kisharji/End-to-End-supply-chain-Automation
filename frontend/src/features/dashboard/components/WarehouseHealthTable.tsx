import { useState, useEffect } from 'react'
import { Panel, ProgressBar, SeverityBadge, StatusDot } from '@/components/common/Panel'
import { DataTable } from '@/components/common/DataTable'
import type { Column } from '@/components/common/DataTable'
import api from '@/lib/api'

interface WHRow {
  id: string
  name: string
  city: string
  status: 'active' | 'maintenance' | 'degraded' | string
  utilization: number
  onHand: number
  alerts: number
  orders24h: number
  fillRate: number
  lastSync: string
}

interface WarehouseResponse {
  warehouses: {
    id: string
    name: string
    city: string
    status: string
    current_utilization: number
  }[]
  total: number
}

const statusVariant = (s: string): 'ok' | 'warning' | 'error' => {
  return s === 'active' ? 'ok' : s === 'degraded' ? 'warning' : 'error'
}

const COLUMNS: Column<WHRow>[] = [
  {
    key: 'name',
    header: 'Warehouse',
    render: (row) => (
      <div>
        <div style={{ fontSize: 12, fontWeight: 500, color: 'var(--color-text-primary)' }}>{row.name}</div>
        <div style={{ fontSize: 11, color: 'var(--color-text-muted)' }}>{row.city}</div>
      </div>
    ),
  },
  {
    key: 'status',
    header: 'Status',
    width: 80,
    render: (row) => (
      <div className="flex items-center gap-1.5">
        <StatusDot status={statusVariant(row.status)} pulse={row.status === 'active'} />
        <span style={{ fontSize: 11, color: 'var(--color-text-secondary)', textTransform: 'capitalize' }}>{row.status}</span>
      </div>
    ),
  },
  {
    key: 'utilization',
    header: 'Utilization',
    width: 110,
    render: (row) => (
      <div style={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
        <div style={{ fontSize: 11, color: row.utilization > 85 ? 'var(--color-status-error)' : row.utilization > 70 ? 'var(--color-status-warning)' : 'var(--color-status-ok)' }}>
          {row.utilization}%
        </div>
        <ProgressBar value={row.utilization} height={3} />
      </div>
    ),
  },
  {
    key: 'onHand',
    header: 'On Hand',
    width: 75,
    align: 'right',
    render: (row) => (
      <span style={{ fontSize: 12, fontVariantNumeric: 'tabular-nums', color: 'var(--color-text-primary)' }}>
        {row.onHand.toLocaleString('en-IN')}
      </span>
    ),
  },
  {
    key: 'orders24h',
    header: 'Orders 24h',
    width: 80,
    align: 'right',
    render: (row) => (
      <span style={{ fontSize: 12, fontVariantNumeric: 'tabular-nums', color: 'var(--color-text-primary)' }}>
        {row.orders24h.toLocaleString('en-IN')}
      </span>
    ),
  },
  {
    key: 'fillRate',
    header: 'Fill Rate',
    width: 70,
    align: 'right',
    render: (row) => (
      <span style={{ fontSize: 12, color: row.fillRate < 95 ? 'var(--color-status-warning)' : 'var(--color-status-ok)' }}>
        {row.fillRate}%
      </span>
    ),
  },
  {
    key: 'alerts',
    header: 'Alerts',
    width: 55,
    align: 'center',
    render: (row) => (
      row.alerts > 0
        ? <SeverityBadge label={String(row.alerts)} severity="warning" />
        : <span style={{ fontSize: 11, color: 'var(--color-text-disabled)' }}>—</span>
    ),
  },
  {
    key: 'lastSync',
    header: 'Sync',
    width: 70,
    render: (row) => (
      <span style={{ fontSize: 11, fontFamily: 'var(--font-mono)', color: 'var(--color-text-muted)' }}>{row.lastSync}</span>
    ),
  },
]

interface WarehouseHealthTableProps {
  inventory_health?: Record<string, { on_hand: number; reserved: number; safety_stock: number }>
}

export function WarehouseHealthTable({ inventory_health }: WarehouseHealthTableProps) {
  const [liveWarehouses, setLiveWarehouses] = useState<WarehouseResponse['warehouses']>([])

  useEffect(() => {
    const fetchWH = async () => {
      try {
        const res = await api.get<WarehouseResponse>('/warehouses/')
        setLiveWarehouses(res.data?.warehouses || [])
      } catch (err) {
        console.error("Failed to fetch warehouses", err)
      }
    }
    fetchWH()
    const interval = setInterval(fetchWH, 5000)
    return () => clearInterval(interval)
  }, [])

  const rows: WHRow[] = liveWarehouses.map((w) => {
    const health = inventory_health ? (inventory_health[w.id] || inventory_health[w.name]) : null
    return {
      id: w.id,
      name: w.name,
      city: w.city,
      status: w.status,
      utilization: w.current_utilization,
      onHand: health?.on_hand || 0,
      alerts: 0, // Could be fetched if needed
      orders24h: 0, // Could be fetched if needed
      fillRate: 98.0,
      lastSync: 'just now',
    }
  })

  return (
    <Panel
      title="Warehouse Health Summary"
      subtitle="Live Database Status"
      noPad
      actions={
        <button className="btn btn-ghost" style={{ fontSize: 11, padding: '2px 6px' }}>
          Drill down →
        </button>
      }
    >
      <DataTable columns={COLUMNS} rows={rows} keyField="id" stickyHeader />
    </Panel>
  )
}
