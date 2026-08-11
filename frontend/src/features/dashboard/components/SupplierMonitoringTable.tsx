import { useState, useEffect } from 'react'
import { Panel, SeverityBadge, ProgressBar } from '@/components/common/Panel'
import { DataTable } from '@/components/common/DataTable'
import type { Column } from '@/components/common/DataTable'
import api from '@/lib/api'

interface SupplierRow {
  supplier_id: string
  name: string
  score: number
  reliability_score: number
  quality_rating: number
  risk: 'low' | 'medium' | 'high'
}

interface OptimizationResponse {
  suppliers_evaluated: number
  top_suppliers: SupplierRow[]
  high_risk_suppliers: SupplierRow[]
}

const COLUMNS: Column<SupplierRow>[] = [
  {
    key: 'name',
    header: 'Supplier Name',
    render: (row) => (
      <span style={{ fontSize: 12, fontWeight: 500, color: 'var(--color-text-primary)' }}>
        {row.name}
      </span>
    ),
  },
  {
    key: 'score',
    header: 'Overall Score',
    width: 90,
    align: 'right',
    render: (row) => (
      <span style={{ fontSize: 12, fontVariantNumeric: 'tabular-nums', color: row.score < 60 ? 'var(--color-status-error)' : 'var(--color-text-primary)' }}>
        {row.score.toFixed(1)}
      </span>
    ),
  },
  {
    key: 'reliability_score',
    header: 'Reliability',
    width: 100,
    render: (row) => (
      <div style={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
        <div style={{ fontSize: 11, color: row.reliability_score < 75 ? 'var(--color-status-error)' : 'var(--color-status-ok)' }}>
          {row.reliability_score}%
        </div>
        <ProgressBar value={row.reliability_score} height={3} />
      </div>
    ),
  },
  {
    key: 'quality_rating',
    header: 'Quality',
    width: 70,
    align: 'right',
    render: (row) => (
      <span style={{ fontSize: 12, color: 'var(--color-text-muted)' }}>
        {row.quality_rating}/5
      </span>
    ),
  },
  {
    key: 'risk',
    header: 'Risk',
    width: 70,
    align: 'center',
    render: (row) => (
      <SeverityBadge 
        label={row.risk} 
        severity={row.risk === 'low' ? 'ok' : row.risk === 'medium' ? 'warning' : 'critical'} 
      />
    ),
  },
]

export function SupplierMonitoringTable() {
  const [suppliers, setSuppliers] = useState<SupplierRow[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchSuppliers = async () => {
      try {
        const res = await api.get<OptimizationResponse>('/optimization/suppliers')
        // Combine high risk and top suppliers, ensuring high risk appears first
        const combined = [
          ...res.data.high_risk_suppliers,
          ...res.data.top_suppliers
        ]
        
        // Remove duplicates by ID
        const unique = Array.from(new Map(combined.map(item => [item.supplier_id, item])).values())
        
        setSuppliers(unique)
      } catch (err) {
        console.error("Failed to fetch suppliers", err)
      } finally {
        setLoading(false)
      }
    }
    
    fetchSuppliers()
    const interval = setInterval(fetchSuppliers, 5000)
    return () => clearInterval(interval)
  }, [])

  return (
    <Panel
      title="Live Supplier Monitoring"
      subtitle="High-risk and Top performing vendors"
      noPad
      actions={
        <button className="btn btn-ghost" style={{ fontSize: 11, padding: '2px 6px' }}>
          View All →
        </button>
      }
    >
      <DataTable 
        columns={COLUMNS} 
        rows={suppliers} 
        keyField="supplier_id" 
        stickyHeader 
      />
    </Panel>
  )
}
