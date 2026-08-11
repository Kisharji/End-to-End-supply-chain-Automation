import { AlertTriangle, AlertCircle, Info, Circle } from 'lucide-react'
import { Panel } from '@/components/common/Panel'
import { SeverityBadge, StatusDot } from '@/components/common/Panel'
import { DataTable } from '@/components/common/DataTable'
import type { Column } from '@/components/common/DataTable'
import { timeAgo } from '@/lib/utils'

interface Alert {
  id: string
  severity: 'critical' | 'high' | 'warning' | 'info'
  title: string
  agent: string
  entity: string
  ts: string
  status: 'active' | 'acknowledged'
}

const ALERTS: Alert[] = [
  { id: '1', severity: 'critical', title: 'Low stock — SKU EL-00003 below safety', agent: 'inventory_agent', entity: 'Mumbai WH', ts: new Date(Date.now() - 2 * 60000).toISOString(), status: 'active' },
  { id: '2', severity: 'high', title: 'Supplier RapidPack delayed 3 days', agent: 'supplier_agent', entity: 'Supply Chain', ts: new Date(Date.now() - 15 * 60000).toISOString(), status: 'active' },
  { id: '3', severity: 'warning', title: 'Demand spike +340% Electronics', agent: 'demand_agent', entity: 'Bangalore WH', ts: new Date(Date.now() - 32 * 60000).toISOString(), status: 'acknowledged' },
  { id: '4', severity: 'high', title: 'Route NH48 congestion — 4h delay', agent: 'route_agent', entity: 'Delhi → Lucknow', ts: new Date(Date.now() - 60 * 60000).toISOString(), status: 'active' },
  { id: '5', severity: 'warning', title: 'Vehicle TN-01-AB-1234 maintenance due', agent: 'transport_agent', entity: 'Chennai Hub', ts: new Date(Date.now() - 120 * 60000).toISOString(), status: 'active' },
]

const SEV_MAP = {
  critical: 'critical' as const,
  high: 'high' as const,
  warning: 'warning' as const,
  info: 'info' as const,
}

const COLUMNS: Column<Alert>[] = [
  {
    key: 'severity',
    header: 'Sev',
    width: 60,
    render: (row) => <SeverityBadge label={row.severity} severity={SEV_MAP[row.severity]} />,
  },
  {
    key: 'title',
    header: 'Alert',
    render: (row) => (
      <span style={{ fontSize: 12, color: 'var(--color-text-primary)' }}>{row.title}</span>
    ),
  },
  {
    key: 'agent',
    header: 'Agent',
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
    width: 80,
    render: (row) => (
      <span style={{ fontSize: 11, color: 'var(--color-text-muted)' }}>{row.ts}</span>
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
  const rows = alerts.map((a) => ({
    id: a.id,
    severity: (a.severity === 'critical' || a.severity === 'high' || a.severity === 'info') ? a.severity : 'warning' as any,
    title: a.title,
    agent: a.source_agent,
    entity: (a.message || '').includes('Mumbai') ? 'Mumbai WH' : (a.message || '').includes('Delhi') ? 'Delhi WH' : 'Supply Chain',
    ts: a.created_at,
    status: a.status === 'acknowledged' ? 'acknowledged' as const : 'active' as const
  }))

  const active = rows.filter((a) => a.status === 'active').length

  return (
    <Panel
      title="Active Alerts Feed"
      subtitle={`${active} unresolved`}
      noPad
      actions={
        <button className="btn btn-ghost" style={{ fontSize: 11, padding: '2px 6px' }}>
          View all →
        </button>
      }
    >
      <DataTable
        columns={COLUMNS}
        rows={rows}
        keyField="id"
        maxHeight={310}
        stickyHeader
        emptyMessage="No active alerts"
      />
    </Panel>
  )
}

