import { useState, useEffect } from 'react'
import { Panel, SeverityBadge } from '@/components/common/Panel'
import { DataTable } from '@/components/common/DataTable'
import type { Column } from '@/components/common/DataTable'
import { AuditService } from '@/services/audit.service'
import type { AuditLog } from '@/types/audit'

const COLUMNS: Column<AuditLog>[] = [
  {
    key: 'timestamp',
    header: 'Timestamp',
    width: 170,
    render: (r) => <span className="tabular-nums" style={{ fontSize: 12, color: 'var(--color-text-secondary)' }}>{new Date(r.timestamp).toLocaleString()}</span>,
  },
  {
    key: 'action',
    header: 'Action',
    width: 140,
    render: (r) => <span style={{ fontSize: 12, fontWeight: 500 }}>{r.action}</span>,
  },
  { key: 'entity_type', header: 'Entity Type', width: 120 },
  {
    key: 'entity_id',
    header: 'Entity ID',
    width: 260,
    render: (r) => <span style={{ fontFamily: 'var(--font-mono)', fontSize: 11, color: 'var(--color-text-muted)' }}>{r.entity_id || '—'}</span>,
  },
  {
    key: 'user_id',
    header: 'Actor',
    width: 180,
    render: (r) => {
      const isAgent = r.user_id?.toLowerCase().includes('agent')
      const actor = r.user_id || 'System'
      return isAgent ? (
        <SeverityBadge label={actor} severity="info" />
      ) : (
        <span style={{ fontFamily: 'var(--font-mono)', fontSize: 11, color: 'var(--color-text-secondary)' }}>
          {actor}
        </span>
      )
    },
  },
  {
    key: 'details',
    header: 'Details',
    render: (r) => {
      const detailsStr = r.details ? JSON.stringify(r.details) : '—'
      const isSim = detailsStr.includes('is_simulation')
      return (
        <div className="flex items-center gap-2">
          {isSim && <SeverityBadge label="Simulation" severity="warning" />}
          <span className="truncate max-w-[360px]" title={detailsStr} style={{ fontSize: 11, color: 'var(--color-text-muted)' }}>
            {detailsStr}
          </span>
        </div>
      )
    },
  },
]

export default function AuditLogPage() {
  const [logs, setLogs] = useState<AuditLog[]>([])
  const [total, setTotal] = useState(0)

  useEffect(() => {
    AuditService.getLogs(0, 50)
      .then((res) => {
        setLogs(res.items)
        setTotal(res.total)
      })
      .catch(console.error)
  }, [])

  return (
    <div className="flex flex-col gap-4">
      <div>
        <h1 style={{ fontSize: 18, fontWeight: 600, color: 'var(--color-text-primary)', letterSpacing: '-0.01em' }}>
          Audit Logs
        </h1>
        <p style={{ color: 'var(--color-text-muted)', fontSize: 12, marginTop: 2 }}>
          Immutable trail of system and operator actions ({total.toLocaleString('en-IN')} total events)
        </p>
      </div>
      <Panel noPad>
        <DataTable columns={COLUMNS} rows={logs} keyField="id" stickyHeader maxHeight={600} />
      </Panel>
    </div>
  )
}
