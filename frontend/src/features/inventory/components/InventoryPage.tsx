import { useState, useEffect, useCallback } from 'react'
import { Box, AlertOctagon, AlertTriangle, CheckCircle, Database } from 'lucide-react'
import { Panel, SeverityBadge, ProgressBar, StatTile } from '@/components/common/Panel'
import { DataTable } from '@/components/common/DataTable'
import type { Column } from '@/components/common/DataTable'
import api from '@/lib/api'

interface InventoryRow {
  id: string; warehouse: string; sku: string; product: string; category: string
  onHand: number; reserved: number; safetyStock: number; utilPct: number; status: string
}

interface InventoryResponse {
  items: InventoryRow[];
  total: number;
  critical_count: number;
  warning_count: number;
  healthy_count: number;
  total_on_hand: number;
}

const COLS: Column<InventoryRow>[] = [
  { key: 'warehouse', header: 'Warehouse', width: 140, render: r => <span style={{ fontSize: 13, fontWeight: 500 }}>{r.warehouse}</span> },
  { key: 'sku', header: 'SKU', width: 100, render: r => <span style={{ fontFamily: 'var(--font-mono)', fontSize: 12, color: 'var(--color-text-muted)' }}>{r.sku}</span> },
  { key: 'product', header: 'Product', render: r => <span style={{ fontSize: 13 }}>{r.product}</span> },
  { key: 'category', header: 'Category', width: 110, render: r => <span style={{ fontSize: 12, color: 'var(--color-text-muted)' }}>{r.category}</span> },
  { key: 'onHand', header: 'On Hand', width: 90, align: 'right', render: r => (
    <span style={{ fontVariantNumeric: 'tabular-nums', fontWeight: 600, color: r.onHand < r.safetyStock ? 'var(--color-status-error)' : 'var(--color-text-primary)' }}>{r.onHand}</span>
  )},
  { key: 'safetyStock', header: 'Safety Stk', width: 90, align: 'right', render: r => <span style={{ fontVariantNumeric: 'tabular-nums', fontWeight: 500, color: 'var(--color-text-muted)' }}>{r.safetyStock}</span> },
  { key: 'utilPct', header: 'Coverage', width: 120, render: r => (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
      <span style={{ fontSize: 11, fontWeight: 600, color: r.utilPct < 50 ? 'var(--color-status-error)' : r.utilPct < 80 ? 'var(--color-status-warning)' : 'var(--color-status-ok)' }}>{r.utilPct}%</span>
      <ProgressBar value={Math.min(r.utilPct, 100)} height={4} color={r.utilPct < 50 ? 'var(--color-status-error)' : undefined} />
    </div>
  )},
  { key: 'status', header: 'Status', width: 100, render: r => (
    <SeverityBadge label={r.status} severity={r.status === 'critical' ? 'critical' : r.status === 'warning' ? 'warning' : 'ok'} />
  )},
]

export default function InventoryPage() {
  const [data, setData] = useState<InventoryResponse | null>(null)
  
  const fetchInventory = useCallback(async () => {
    try {
      const response = await api.get<InventoryResponse>('/inventory/')
      setData(response.data)
    } catch (err) {
      console.error("Failed to fetch inventory", err)
    }
  }, [])

  useEffect(() => {
    fetchInventory()
    const interval = setInterval(fetchInventory, 5000)
    return () => clearInterval(interval)
  }, [fetchInventory])

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-6)' }}>
      <div>
        <h1 style={{ fontSize: 18, fontWeight: 600, color: 'var(--color-text-primary)', letterSpacing: '-0.02em' }}>Inventory Management</h1>
        <p style={{ fontSize: 13, color: 'var(--color-text-muted)', marginTop: 'var(--space-1)', fontWeight: 500 }}>
          Real-time stock levels across 5 warehouses · Safety stock monitoring
        </p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: 'var(--space-4)' }}>
        {[
          { label: 'Total SKUs', value: String(data?.total || 0), color: undefined, icon: Box },
          { label: 'Critical (< safety)', value: String(data?.critical_count || 0), color: 'var(--color-status-error)', icon: AlertOctagon },
          { label: 'Warning (< 80%)', value: String(data?.warning_count || 0), color: 'var(--color-status-warning)', icon: AlertTriangle },
          { label: 'Healthy', value: String(data?.healthy_count || 0), color: 'var(--color-status-ok)', icon: CheckCircle },
          { label: 'Total On-Hand', value: data ? data.total_on_hand.toLocaleString('en-IN') : '0', color: undefined, icon: Database },
        ].map(s => (
          <StatTile key={s.label} label={s.label} value={s.value} color={s.color} icon={s.icon} />
        ))}
      </div>

      <Panel title="Inventory Ledger" subtitle="Showing critical & warning items first" noPad>
        <DataTable columns={COLS} rows={data?.items || []} keyField="id" stickyHeader maxHeight={600} />
      </Panel>
    </div>
  )
}
