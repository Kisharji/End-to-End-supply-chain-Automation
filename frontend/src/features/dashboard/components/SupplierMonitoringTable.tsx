import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router'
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
    width: 95,
    align: 'right',
    render: (row) => (
      <span className="tabular-nums" style={{ fontSize: 12, fontWeight: 600, color: row.score < 60 ? 'var(--color-status-error)' : 'var(--color-text-primary)' }}>
        {row.score.toFixed(1)}
      </span>
    ),
  },
  {
    key: 'reliability_score',
    header: 'Reliability',
    width: 110,
    render: (row) => (
      <div className="flex flex-col gap-1">
        <div className="tabular-nums" style={{ fontSize: 11, fontWeight: 600, color: row.reliability_score < 75 ? 'var(--color-status-error)' : 'var(--color-status-ok)' }}>
          {row.reliability_score}%
        </div>
        <ProgressBar value={row.reliability_score} height={4} />
      </div>
    ),
  },
  {
    key: 'quality_rating',
    header: 'Quality',
    width: 75,
    align: 'right',
    render: (row) => (
      <span className="tabular-nums" style={{ fontSize: 12, color: 'var(--color-text-muted)' }}>
        {row.quality_rating}/5
      </span>
    ),
  },
  {
    key: 'risk',
    header: 'Risk',
    width: 78,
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
  const navigate = useNavigate()
  const [suppliers, setSuppliers] = useState<SupplierRow[]>([])

  useEffect(() => {
    const fetchSuppliers = async () => {
      try {
        const res = await api.get<OptimizationResponse>('/optimization/suppliers')
        const combined = [
          ...res.data.high_risk_suppliers,
          ...res.data.top_suppliers,
        ]
        const unique = Array.from(new Map(combined.map((item) => [item.supplier_id, item])).values())
        setSuppliers(unique)
      } catch (err) {
        console.error('Failed to fetch suppliers', err)
      }
    }

    fetchSuppliers()
    const interval = setInterval(fetchSuppliers, 5000)
    return () => clearInterval(interval)
  }, [])

  return (
    <Panel
      title="Live Supplier Monitoring"
      subtitle="High-risk and top performing vendors"
      noPad
      actions={
        <button
          type="button"
          className="btn btn-ghost"
          style={{ fontSize: 11, padding: '2px 8px', minHeight: 26 }}
          onClick={() => navigate('/optimization')}
        >
          View all →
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
