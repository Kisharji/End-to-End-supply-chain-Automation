import { useState, useEffect } from 'react'
import { Panel } from '@/components/common/Panel'
import { DataTable } from '@/components/common/DataTable'
import type { Column } from '@/components/common/DataTable'
import { AuditService } from '@/services/audit.service'
import type { AuditLog } from '@/types/audit'

const COLUMNS: Column<AuditLog>[] = [
  {
    key: 'timestamp',
    header: 'Timestamp',
    width: 160,
    render: r => <span style={{ fontSize: 12, color: 'var(--color-text-secondary)' }}>{new Date(r.timestamp).toLocaleString()}</span>
  },
  {
    key: 'action',
    header: 'Action',
    width: 120,
    render: r => <span style={{ fontSize: 12, fontWeight: 500 }}>{r.action}</span>
  },
  { key: 'entity_type', header: 'Entity Type', width: 120 },
  { key: 'entity_id', header: 'Entity ID', width: 280, render: r => <span style={{ fontFamily: 'var(--font-mono)', fontSize: 11 }}>{r.entity_id || '-'}</span> },
  { 
    key: 'user_id', 
    header: 'User ID', 
    width: 280, 
    render: r => {
      const isAgent = r.user_id?.toLowerCase().includes('agent');
      const isSystem = !r.user_id || r.user_id === 'System';
      return (
        <span style={{ 
          fontFamily: 'var(--font-mono)', 
          fontSize: 11,
          padding: '2px 6px',
          borderRadius: 4,
          background: isAgent ? 'var(--color-status-info)' : (isSystem ? 'var(--color-bg-secondary)' : 'transparent'),
          color: isAgent ? '#000' : 'inherit',
          fontWeight: isAgent ? 600 : 'normal'
        }}>
          {r.user_id || 'System'}
        </span>
      )
    } 
  },
  {
    key: 'details',
    header: 'Details',
    render: r => {
      const detailsStr = r.details ? JSON.stringify(r.details) : '-';
      const isSim = detailsStr.includes('is_simulation');
      return (
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          {isSim && <span style={{ fontSize: 9, background: 'var(--color-status-warning)', color: '#000', padding: '2px 4px', borderRadius: 2, textTransform: 'uppercase', fontWeight: 'bold' }}>Simulation</span>}
          <span style={{ fontSize: 11, color: 'var(--color-text-muted)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', maxWidth: 400 }}>
            {detailsStr}
          </span>
        </div>
      )
    }
  }
]

export default function AuditLogPage() {
  const [logs, setLogs] = useState<AuditLog[]>([])
  const [total, setTotal] = useState(0)

  useEffect(() => {
    AuditService.getLogs(0, 50).then(res => {
      setLogs(res.items)
      setTotal(res.total)
    }).catch(console.error)
  }, [])

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <div>
        <h1 style={{ fontSize: 20, fontWeight: 600, color: 'var(--color-text-primary)' }}>Audit Logs</h1>
        <p style={{ color: 'var(--color-text-muted)', fontSize: 13, marginTop: 4 }}>
          Immutable trail of system and user actions. ({total} total)
        </p>
      </div>
      <Panel noPad>
        <DataTable columns={COLUMNS} rows={logs} keyField="id" stickyHeader maxHeight={600} />
      </Panel>
    </div>
  )
}
