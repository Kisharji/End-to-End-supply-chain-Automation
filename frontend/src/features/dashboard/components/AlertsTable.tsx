import { useNavigate } from 'react-router'
import { Panel, SeverityBadge } from '@/components/common/Panel'
import { DataTable } from '@/components/common/DataTable'
import type { Column } from '@/components/common/DataTable'
import { timeAgo } from '@/lib/utils'

interface AlertRow {
  id: string
  severity: 'critical' | 'high' | 'warning' | 'info'
  title: string
  agent: string
  entity: string
  ts: string
  status: 'active' | 'acknowledged'
}

const SEV_MAP = {
  critical: 'critical' as const,
  high: 'high' as const,
  warning: 'warning' as const,
  info: 'info' as const,
}

const COLUMNS: Column<AlertRow>[] = [
  {
    key: 'severity',
    header: 'Severity',
    width: 78,
    render: (row) => <SeverityBadge label={row.severity} severity={SEV_MAP[row.severity]} />,
  },
  {
    key: 'title',
    header: 'Alert',
    render: (row) => (
      <span className="truncate block max-w-[200px]" title={row.title} style={{ fontSize: 12, color: 'var(--color-text-primary)' }}>
        {row.title}
      </span>
    ),
  },
  {
    key: 'agent',
    header: 'Source',
    width: 110,
    render: (row) => (
      <span style={{ fontSize: 11, fontFamily: 'var(--font-mono)', color: 'var(--color-text-muted)' }}>
        {row.agent}
      </span>
    ),
  },
  {
    key: 'ts',
    header: 'Time',
    width: 72,
    render: (row) => (
      <span className="tabular-nums" style={{ fontSize: 11, color: 'var(--color-text-muted)' }}>
        {row.ts ? timeAgo(row.ts) : '—'}
      </span>
    ),
  },
  {
    key: 'status',
    header: 'State',
    width: 90,
    render: (row) => (
      <SeverityBadge label={row.status} severity={row.status === 'active' ? 'warning' : 'neutral'} />
    ),
  },
]

interface AlertsTableProps {
  alerts: Array<{
    id: string
    alert_type: string
    severity: string
    title: string
    message: string
    source_agent: string
    created_at: string
    status: string
  }>
}

export function AlertsTable({ alerts }: AlertsTableProps) {
  const navigate = useNavigate()

  const rows: AlertRow[] = alerts.map((a) => ({
    id: a.id,
    severity: (a.severity === 'critical' || a.severity === 'high' || a.severity === 'info') ? a.severity : 'warning',
    title: a.title,
    agent: a.source_agent,
    entity: (a.message || '').includes('Mumbai') ? 'Mumbai WH' : (a.message || '').includes('Delhi') ? 'Delhi WH' : 'Supply Chain',
    ts: a.created_at,
    status: a.status === 'acknowledged' ? 'acknowledged' : 'active',
  }))

  const active = rows.filter((a) => a.status === 'active').length

  return (
    <Panel
      title="Active Alerts Feed"
      subtitle={`${active} unresolved`}
      noPad
      actions={
        <button
          type="button"
          className="btn btn-ghost"
          style={{ fontSize: 11, padding: '2px 8px', minHeight: 26 }}
          onClick={() => navigate('/scenarios')}
        >
          View all →
        </button>
      }
    >
      <DataTable
        columns={COLUMNS}
        rows={rows}
        keyField="id"
        maxHeight={300}
        stickyHeader
        emptyMessage="No active alerts"
      />
    </Panel>
  )
}
