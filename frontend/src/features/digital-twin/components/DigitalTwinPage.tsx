import { useState, useCallback, useEffect } from 'react'
import { Zap, Box, Map, Route, Activity, Package, X } from 'lucide-react'
import {
  ReactFlow, Background, Controls, MiniMap,
  useNodesState, useEdgesState, Handle, Position,
  BackgroundVariant,
} from '@xyflow/react'
import type { Node, Edge, NodeProps } from '@xyflow/react'
import '@xyflow/react/dist/style.css'
import { Panel, StatusDot, SeverityBadge, ProgressBar, StatTile } from '@/components/common/Panel'
import { DataTable } from '@/components/common/DataTable'
import { useTheme } from '@/hooks/useTheme'
import api from '@/lib/api'

interface WHData extends Record<string, unknown> {
  label: string
  city: string
  utilization: number
  orders: number
}
interface HubData extends Record<string, unknown> {
  label: string
  load: number
}
interface RfidData extends Record<string, unknown> {
  label: string
  status: 'ok' | 'warning'
  reads: number
}

function WarehouseNode({ data }: NodeProps) {
  const d = data as unknown as WHData
  const status = d.utilization > 85 ? 'error' : d.utilization > 70 ? 'warning' : 'ok'
  const borderColor = d.utilization > 85 ? 'var(--color-status-error)' : d.utilization > 70 ? 'var(--color-status-warning)' : 'var(--color-border-default)'
  return (
    <div
      className="rounded-md p-3 text-xs"
      style={{
        minWidth: 180,
        background: 'var(--color-bg-primary)',
        border: `1px solid ${borderColor}`,
        boxShadow: '0 4px 12px rgba(0, 0, 0, 0.14)',
      }}
    >
      <Handle type="source" position={Position.Right} style={{ background: '#3b82f6', width: 6, height: 6, border: 'none' }} />
      <Handle type="target" position={Position.Left} style={{ background: '#3b82f6', width: 6, height: 6, border: 'none' }} />
      <div className="flex items-center gap-1.5 mb-1">
        <StatusDot status={status as 'ok' | 'warning' | 'error'} pulse={status === 'ok'} />
        <span style={{ fontWeight: 600, color: 'var(--color-text-primary)' }}>{d.label}</span>
      </div>
      <div style={{ color: 'var(--color-text-muted)', marginBottom: 8, fontSize: 11 }}>{d.city}</div>
      <ProgressBar value={d.utilization} height={4} />
      <div className="flex justify-between mt-1.5 tabular-nums" style={{ color: 'var(--color-text-muted)', fontSize: 10, fontWeight: 500 }}>
        <span>{d.utilization}% util</span>
        <span>{d.orders.toLocaleString('en-IN')} orders/d</span>
      </div>
    </div>
  )
}

function HubNode({ data }: NodeProps) {
  const d = data as unknown as HubData
  return (
    <div
      className="rounded-md px-3 py-2 text-xs"
      style={{
        minWidth: 140,
        background: 'var(--color-bg-secondary)',
        border: '1px solid var(--color-border-default)',
      }}
    >
      <Handle type="target" position={Position.Left} style={{ background: '#8b5cf6', width: 6, height: 6, border: 'none' }} />
      <Handle type="source" position={Position.Right} style={{ background: '#8b5cf6', width: 6, height: 6, border: 'none' }} />
      <div className="flex items-center gap-1.5 font-semibold mb-1" style={{ color: 'var(--color-text-primary)' }}>
        <span className="w-1.5 h-1.5 rounded-full" style={{ background: '#8b5cf6' }} />
        {d.label}
      </div>
      <div className="tabular-nums" style={{ color: 'var(--color-text-muted)', fontSize: 10 }}>
        {d.load.toLocaleString('en-IN')} pkgs active
      </div>
    </div>
  )
}

function RfidNode({ data }: NodeProps) {
  const d = data as unknown as RfidData
  return (
    <div
      className="rounded px-2 py-1.5 text-[10px]"
      style={{
        background: 'var(--color-bg-active)',
        border: '1px solid var(--color-border-default)',
        minWidth: 110,
      }}
    >
      <Handle type="target" position={Position.Top} style={{ background: '#3b82f6', width: 4, height: 4, border: 'none' }} />
      <div className="flex items-center gap-1 font-semibold" style={{ color: 'var(--color-accent-blue)' }}>
        <Activity size={10} aria-hidden="true" /> {d.label}
      </div>
      <div className="flex items-center gap-1 mt-1 tabular-nums" style={{ color: 'var(--color-text-muted)' }}>
        <StatusDot status={d.status} />
        {d.reads} reads/min
      </div>
    </div>
  )
}

const NODE_TYPES = { warehouse: WarehouseNode, hub: HubNode, rfid: RfidNode }

function NodeDetailPanel({ node, onClose }: { node: Node | null; onClose: () => void }) {
  if (!node) return null
  const d = node.data as Record<string, unknown>
  return (
    <div
      className="absolute right-4 top-4 w-64 z-10 rounded-md overflow-hidden"
      style={{
        background: 'var(--color-bg-primary)',
        border: '1px solid var(--color-border-default)',
        boxShadow: '0 10px 28px rgba(0, 0, 0, 0.28)',
      }}
    >
      <div className="panel-header" style={{ background: 'var(--color-bg-secondary)' }}>
        <span className="panel-title">{(node.type ?? '').toUpperCase()} DETAILS</span>
        <button
          type="button"
          aria-label="Close node details"
          className="btn-ghost rounded p-1"
          onClick={onClose}
        >
          <X size={14} aria-hidden="true" />
        </button>
      </div>
      <div className="p-3.5 text-xs flex flex-col gap-2">
        {Object.entries(d).map(([k, v]) => (
          <div key={k} className="flex justify-between items-center gap-2">
            <span className="capitalize" style={{ color: 'var(--color-text-muted)', fontWeight: 500 }}>{k}</span>
            <span className="tabular-nums font-semibold truncate" style={{ color: 'var(--color-text-primary)' }}>
              {typeof v === 'number' ? v.toLocaleString('en-IN') : String(v)}
            </span>
          </div>
        ))}
      </div>
    </div>
  )
}

export default function DigitalTwinPage() {
  const { isDark } = useTheme()
  const [nodes, setNodes, onNodesChange] = useNodesState<Node>([])
  const [edges, setEdges, onEdgesChange] = useEdgesState<Edge>([])
  const [selectedNode, setSelectedNode] = useState<Node | null>(null)
  const [runningAgents, setRunningAgents] = useState(false)
  const [summary, setSummary] = useState({ warehouses: 5, hubs: 5, routes: 25, readers: 27 })

  const handleRunDiagnostics = async () => {
    setRunningAgents(true)
    try {
      await api.post('/agents/run')
    } catch (err) {
      console.error('Failed to run agents', err)
    } finally {
      setRunningAgents(false)
    }
  }

  const fetchTopology = useCallback(async () => {
    try {
      const response = await api.get('/warehouses/network/topology')
      const { nodes: backendNodes, edges: backendEdges, summary: backendSummary } = response.data
      setNodes(backendNodes || [])
      setEdges(backendEdges || [])
      if (backendSummary) {
        setSummary({
          warehouses: backendSummary.warehouses_count,
          hubs: backendSummary.hubs_count,
          routes: backendSummary.routes_count,
          readers: backendSummary.readers_count,
        })
      }
    } catch (err) {
      console.error('Failed to fetch network topology', err)
    }
  }, [setNodes, setEdges])

  useEffect(() => {
    fetchTopology()
    const interval = setInterval(fetchTopology, 10000)
    return () => clearInterval(interval)
  }, [fetchTopology])

  const onNodeClick = useCallback((_: React.MouseEvent, node: Node) => setSelectedNode(node), [])

  const routeColumns = [
    { key: 'route', header: 'Route' },
    { key: 'status', header: 'Status', render: (r: any) => <SeverityBadge label={r.status} severity={r.status === 'congested' ? 'warning' : 'ok'} /> },
    { key: 'dist', header: 'Distance' },
    { key: 'eta', header: 'ETA' },
    {
      key: 'traffic',
      header: 'Traffic Multiplier',
      render: (r: any) => (
        <span className="tabular-nums font-medium" style={{ color: r.traffic > 2 ? 'var(--color-status-error)' : r.traffic > 1.5 ? 'var(--color-status-warning)' : 'var(--color-status-ok)' }}>
          {r.traffic}×
        </span>
      ),
    },
    { key: 'ships', header: 'Active Shipments', align: 'right' as const },
    { key: 'risk', header: 'Risk Level', render: (r: any) => <SeverityBadge label={r.risk} severity={r.risk === 'high' ? 'critical' : r.risk === 'medium' ? 'warning' : 'ok'} /> },
  ]

  const routeData = [
    { route: 'Mumbai → Pune Hub', status: 'active', dist: '148 km', eta: '3.2h', traffic: 1.4, ships: 124, risk: 'low' },
    { route: 'Delhi NCR → Lucknow Hub', status: 'congested', dist: '555 km', eta: '11.8h', traffic: 2.8, ships: 89, risk: 'high' },
    { route: 'Bangalore → Kochi Hub', status: 'active', dist: '540 km', eta: '9.1h', traffic: 1.2, ships: 67, risk: 'low' },
    { route: 'Hyderabad → Jaipur Hub', status: 'active', dist: '1180 km', eta: '22h', traffic: 1.6, ships: 43, risk: 'medium' },
    { route: 'Chennai → Kolkata Hub', status: 'active', dist: '1660 km', eta: '31h', traffic: 1.1, ships: 28, risk: 'low' },
  ]

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 style={{ fontSize: 18, fontWeight: 600, color: 'var(--color-text-primary)', letterSpacing: '-0.01em' }}>
            Digital Twin
          </h1>
          <p style={{ fontSize: 12, color: 'var(--color-text-muted)', marginTop: 2 }}>
            Live topology · {summary.warehouses} warehouses · {summary.hubs} hubs · {summary.routes} routes · {summary.readers} RFID readers
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            className="btn btn-primary"
            onClick={handleRunDiagnostics}
            disabled={runningAgents}
          >
            <Zap size={14} aria-hidden="true" />
            {runningAgents ? 'Running Diagnostics…' : 'Run Diagnostics'}
          </button>
          <div className="flex items-center gap-1.5 text-xs font-medium" style={{ color: 'var(--color-status-ok)' }}>
            <StatusDot status="ok" pulse />
            Live Sync
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
        {[
          { label: 'Warehouses', value: String(summary.warehouses), sub: 'Live DB nodes', icon: Box },
          { label: 'Delivery Hubs', value: String(summary.hubs), sub: 'Operational', icon: Map },
          { label: 'Active Routes', value: String(summary.routes), sub: 'Active paths', icon: Route },
          { label: 'RFID Readers', value: String(summary.readers), sub: 'Telemetry readers', icon: Activity },
          { label: 'In-Transit', value: '1,247', sub: 'shipments now', icon: Package },
        ].map((s) => (
          <StatTile key={s.label} label={s.label} value={s.value} subtext={s.sub} icon={s.icon} />
        ))}
      </div>

      <div className="panel flex flex-col" style={{ height: 560, padding: 0 }}>
        <div className="panel-header">
          <h2 className="panel-title">Network Topology Graph</h2>
          <div className="flex items-center gap-4 text-xs" style={{ color: 'var(--color-text-muted)' }}>
            <span className="flex items-center gap-1.5">
              <span style={{ display: 'inline-block', width: 20, height: 2, background: '#3b82f6' }} /> Active route
            </span>
            <span className="flex items-center gap-1.5">
              <span style={{ display: 'inline-block', width: 20, height: 2, background: '#f59e0b' }} /> Degraded
            </span>
          </div>
        </div>

        <div className="flex-1 relative">
          <NodeDetailPanel node={selectedNode} onClose={() => setSelectedNode(null)} />

          <ReactFlow
            key={nodes.length > 0 ? 'topology-loaded' : 'topology-loading'}
            nodes={nodes}
            edges={edges}
            onNodesChange={onNodesChange}
            onEdgesChange={onEdgesChange}
            onNodeClick={onNodeClick}
            nodeTypes={NODE_TYPES}
            fitView
            fitViewOptions={{ padding: 0.2, maxZoom: 1.1 }}
            style={{ background: 'transparent', minHeight: 520 }}
            proOptions={{ hideAttribution: true }}
          >
            <Background variant={BackgroundVariant.Dots} gap={24} size={1} color={isDark ? 'rgba(148,163,184,0.18)' : '#CBD5E1'} />
            <Controls style={{ background: 'var(--color-bg-secondary)', border: '1px solid var(--color-border-default)', borderRadius: 6 }} />
            <MiniMap
              style={{ background: 'var(--color-bg-secondary)', border: '1px solid var(--color-border-default)', borderRadius: 6 }}
              nodeColor={(n) => {
                if (n.type === 'warehouse') {
                  const util = (n.data as WHData).utilization
                  return util > 85 ? '#ef4444' : util > 70 ? '#f59e0b' : '#10b981'
                }
                return n.type === 'hub' ? '#8b5cf6' : '#3b82f6'
              }}
              maskColor={isDark ? 'rgba(9, 13, 22, 0.7)' : 'rgba(248, 250, 252, 0.7)'}
            />
          </ReactFlow>
        </div>
      </div>

      <Panel title="Critical Routes" subtitle="Sorted by delay risk" noPad>
        <DataTable columns={routeColumns} rows={routeData} keyField="route" />
      </Panel>
    </div>
  )
}
