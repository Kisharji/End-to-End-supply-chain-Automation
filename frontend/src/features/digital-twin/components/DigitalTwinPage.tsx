import { useState, useCallback, useEffect } from 'react'
import { Zap, Box, Map, Route, Activity, Package } from 'lucide-react'
import {
  ReactFlow, Background, Controls, MiniMap,
  useNodesState, useEdgesState, Handle, Position,
  BackgroundVariant,
} from '@xyflow/react'
import type { Node, Edge, NodeProps } from '@xyflow/react'
import '@xyflow/react/dist/style.css'
import { Panel, StatusDot, SeverityBadge, ProgressBar, StatTile } from '@/components/common/Panel'
import { DataTable } from '@/components/common/DataTable'
import api from '@/lib/api'

/* ── Custom node data types ─────────────────────────────── */
interface WHData extends Record<string, unknown> {
  label: string; city: string; utilization: number; orders: number
}
interface HubData extends Record<string, unknown> {
  label: string; load: number
}
interface RfidData extends Record<string, unknown> {
  label: string; status: 'ok' | 'warning'; reads: number
}

/* ── Node components ──────────────────────────────────────── */
function WarehouseNode({ data }: NodeProps) {
  const d = data as unknown as WHData
  const status = d.utilization > 85 ? 'error' : d.utilization > 70 ? 'warning' : 'ok'
  const borderColor = d.utilization > 85 ? '#ef4444' : d.utilization > 70 ? '#f59e0b' : 'var(--color-border-subtle)'
  return (
    <div style={{
      minWidth: 180, background: 'var(--color-bg-primary)',
      border: `1px solid ${borderColor}`, borderRadius: 8, padding: '10px 12px', fontSize: 12,
      boxShadow: '0 4px 12px rgba(0,0,0,0.1)'
    }}>
      <Handle type="source" position={Position.Right} style={{ background: '#3b82f6', width: 6, height: 6, border: 'none' }} />
      <Handle type="target" position={Position.Left} style={{ background: '#3b82f6', width: 6, height: 6, border: 'none' }} />
      <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 4 }}>
        <StatusDot status={status as 'ok' | 'warning' | 'error'} pulse={status === 'ok'} />
        <span style={{ fontWeight: 600, color: 'var(--color-text-primary)', letterSpacing: '-0.01em' }}>{d.label}</span>
      </div>
      <div style={{ color: 'var(--color-text-muted)', marginBottom: 8, fontSize: 11 }}>{d.city}</div>
      <ProgressBar value={d.utilization} height={4} />
      <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 6, color: 'var(--color-text-muted)', fontSize: 10, fontWeight: 500 }}>
        <span>{d.utilization}% util</span>
        <span>{d.orders.toLocaleString()} orders/d</span>
      </div>
    </div>
  )
}

function HubNode({ data }: NodeProps) {
  const d = data as unknown as HubData
  return (
    <div style={{
      minWidth: 140, background: 'var(--color-bg-secondary)',
      border: '1px solid var(--color-border-default)', borderRadius: 8, padding: '8px 12px', fontSize: 11,
      boxShadow: '0 2px 8px rgba(0,0,0,0.05)'
    }}>
      <Handle type="target" position={Position.Left} style={{ background: '#8b5cf6', width: 6, height: 6, border: 'none' }} />
      <Handle type="source" position={Position.Right} style={{ background: '#8b5cf6', width: 6, height: 6, border: 'none' }} />
      <div style={{ fontWeight: 600, color: 'var(--color-text-primary)', marginBottom: 4, display: 'flex', alignItems: 'center', gap: 6 }}>
        <div style={{ width: 6, height: 6, borderRadius: '50%', background: '#8b5cf6' }} />
        {d.label}
      </div>
      <div style={{ color: 'var(--color-text-muted)', fontSize: 10, fontWeight: 500 }}>{d.load.toLocaleString()} pkgs active</div>
    </div>
  )
}

function RfidNode({ data }: NodeProps) {
  const d = data as unknown as RfidData
  return (
    <div style={{
      background: 'rgba(59, 130, 246, 0.05)', border: '1px solid rgba(59, 130, 246, 0.2)',
      borderRadius: 6, padding: '6px 8px', fontSize: 10, minWidth: 110,
    }}>
      <Handle type="target" position={Position.Top} style={{ background: '#3b82f6', width: 4, height: 4, border: 'none' }} />
      <div style={{ color: '#60a5fa', fontWeight: 600, display: 'flex', alignItems: 'center', gap: 4 }}>
        <Activity size={10} /> {d.label}
      </div>
      <div style={{ color: 'var(--color-text-muted)', marginTop: 4, display: 'flex', alignItems: 'center', gap: 4, fontWeight: 500 }}>
        <StatusDot status={d.status} />
        {d.reads} reads/min
      </div>
    </div>
  )
}

const NODE_TYPES = { warehouse: WarehouseNode, hub: HubNode, rfid: RfidNode }

/* ── Graph data ───────────────────────────────────────────── */
const INIT_NODES: Node[] = [
  { id: 'wh-1', type: 'warehouse', position: { x: 80,  y: 200 }, data: { label: 'Mumbai FC',      city: 'Mumbai, MH',    utilization: 87, orders: 1842 } as WHData },
  { id: 'wh-2', type: 'warehouse', position: { x: 80,  y: 50  }, data: { label: 'Delhi NCR Hub',  city: 'Gurugram, HR',  utilization: 72, orders: 1534 } as WHData },
  { id: 'wh-3', type: 'warehouse', position: { x: 80,  y: 360 }, data: { label: 'Bangalore FC',   city: 'Bangalore, KA', utilization: 91, orders: 1120 } as WHData },
  { id: 'wh-4', type: 'warehouse', position: { x: 80,  y: 490 }, data: { label: 'Hyderabad DC',   city: 'Hyderabad, TS', utilization: 65, orders: 780  } as WHData },
  { id: 'wh-5', type: 'warehouse', position: { x: 80,  y: 610 }, data: { label: 'Chennai Hub',    city: 'Chennai, TN',   utilization: 78, orders: 640  } as WHData },
  { id: 'hub-1', type: 'hub', position: { x: 400, y: 100 }, data: { label: 'Pune Hub',     load: 2840 } as HubData },
  { id: 'hub-2', type: 'hub', position: { x: 400, y: 230 }, data: { label: 'Lucknow Hub',  load: 1920 } as HubData },
  { id: 'hub-3', type: 'hub', position: { x: 400, y: 360 }, data: { label: 'Kochi Hub',    load: 1340 } as HubData },
  { id: 'hub-4', type: 'hub', position: { x: 400, y: 470 }, data: { label: 'Jaipur Hub',   load: 1100 } as HubData },
  { id: 'hub-5', type: 'hub', position: { x: 400, y: 580 }, data: { label: 'Kolkata Hub',  load: 980  } as HubData },
  { id: 'rfid-1', type: 'rfid', position: { x: -120, y: 185 }, data: { label: 'RDR-MUM-Z01', status: 'ok',      reads: 142 } as RfidData },
  { id: 'rfid-2', type: 'rfid', position: { x: -120, y: 225 }, data: { label: 'RDR-MUM-Z02', status: 'ok',      reads: 98  } as RfidData },
  { id: 'rfid-3', type: 'rfid', position: { x: -120, y: 350 }, data: { label: 'RDR-BLR-Z01', status: 'warning', reads: 37  } as RfidData },
]

const INIT_EDGES: Edge[] = [
  { id: 'e-1-1', source: 'wh-1', target: 'hub-1', animated: true,  style: { stroke: '#3b82f6', strokeWidth: 1.5, opacity: 0.7 } },
  { id: 'e-1-2', source: 'wh-1', target: 'hub-2', animated: false, style: { stroke: '#3b82f6', strokeWidth: 1,   opacity: 0.3 } },
  { id: 'e-2-2', source: 'wh-2', target: 'hub-2', animated: true,  style: { stroke: '#3b82f6', strokeWidth: 1.5, opacity: 0.7 } },
  { id: 'e-2-4', source: 'wh-2', target: 'hub-4', animated: false, style: { stroke: '#3b82f6', strokeWidth: 1,   opacity: 0.3 } },
  { id: 'e-3-3', source: 'wh-3', target: 'hub-3', animated: true,  style: { stroke: '#f59e0b', strokeWidth: 1.5, opacity: 0.7 } },
  { id: 'e-4-4', source: 'wh-4', target: 'hub-4', animated: true,  style: { stroke: '#3b82f6', strokeWidth: 1.5, opacity: 0.7 } },
  { id: 'e-5-3', source: 'wh-5', target: 'hub-3', animated: true,  style: { stroke: '#3b82f6', strokeWidth: 1.5, opacity: 0.7 } },
  { id: 'e-5-5', source: 'wh-5', target: 'hub-5', animated: false, style: { stroke: '#3b82f6', strokeWidth: 1,   opacity: 0.3 } },
  { id: 'r-1', source: 'rfid-1', target: 'wh-1', style: { stroke: '#3b82f6', strokeWidth: 1, opacity: 0.4, strokeDasharray: '4 4' } },
  { id: 'r-2', source: 'rfid-2', target: 'wh-1', style: { stroke: '#3b82f6', strokeWidth: 1, opacity: 0.4, strokeDasharray: '4 4' } },
  { id: 'r-3', source: 'rfid-3', target: 'wh-3', style: { stroke: '#f59e0b', strokeWidth: 1, opacity: 0.5, strokeDasharray: '4 4' } },
]

/* ── Detail panel ─────────────────────────────────────────── */
function NodeDetailPanel({ node, onClose }: { node: Node | null; onClose: () => void }) {
  if (!node) return null
  const d = node.data as Record<string, unknown>
  return (
    <div style={{
      position: 'absolute', right: 16, top: 16, width: 260, zIndex: 10,
      background: 'var(--color-bg-primary)', border: '1px solid var(--color-border-subtle)', borderRadius: 12,
      boxShadow: '0 8px 32px rgba(0,0,0,0.3)',
      overflow: 'hidden'
    }}>
      <div className="panel-header" style={{ padding: '12px 16px', background: 'var(--color-bg-secondary)', borderBottom: '1px solid var(--color-border-subtle)' }}>
        <span className="panel-title" style={{ fontSize: 12 }}>{(node.type ?? '').toUpperCase()} DETAILS</span>
        <button className="btn btn-ghost" style={{ padding: '4px', height: 'auto' }} onClick={onClose}>×</button>
      </div>
      <div style={{ padding: 16, fontSize: 12, display: 'flex', flexDirection: 'column', gap: 8 }}>
        {Object.entries(d).map(([k, v]) => (
          <div key={k} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ color: 'var(--color-text-muted)', textTransform: 'capitalize', fontWeight: 500 }}>{k}</span>
            <span style={{ fontWeight: 600, color: 'var(--color-text-primary)' }}>{typeof v === 'number' ? v.toLocaleString('en-IN') : String(v)}</span>
          </div>
        ))}
      </div>
    </div>
  )
}

/* ── Page ─────────────────────────────────────────────────── */
export default function DigitalTwinPage() {
  const [nodes, setNodes, onNodesChange] = useNodesState([])
  const [edges, setEdges, onEdgesChange] = useEdgesState([])
  const [selectedNode, setSelectedNode] = useState<Node | null>(null)
  const [loading, setLoading] = useState(true)
  const [runningAgents, setRunningAgents] = useState(false)
  const [summary, setSummary] = useState({ warehouses: 5, hubs: 5, routes: 25, readers: 27 })

  const handleRunDiagnostics = async () => {
    setRunningAgents(true)
    try {
      await api.post('/agents/run')
    } catch (err) {
      console.error("Failed to run agents", err)
    } finally {
      setRunningAgents(false)
    }
  }

  const fetchTopology = useCallback(async () => {
    try {
      const response = await api.get('/warehouses/network/topology')
      const { nodes: backendNodes, edges: backendEdges, summary: backendSummary } = response.data
      setNodes(backendNodes)
      setEdges(backendEdges)
      if (backendSummary) {
        setSummary({
          warehouses: backendSummary.warehouses_count,
          hubs: backendSummary.hubs_count,
          routes: backendSummary.routes_count,
          readers: backendSummary.readers_count
        })
      }
    } catch (err) {
      console.error("Failed to fetch network topology", err)
    } finally {
      setLoading(false)
    }
  }, [setNodes, setEdges])

  useEffect(() => {
    fetchTopology()
  }, [fetchTopology])

  const onNodeClick = useCallback((_: React.MouseEvent, node: Node) => setSelectedNode(node), [])

  const routeColumns = [
    { key: 'route', header: 'Route' },
    { key: 'status', header: 'Status', render: (r: any) => <SeverityBadge label={r.status} severity={r.status === 'congested' ? 'warning' : 'ok'} /> },
    { key: 'dist', header: 'Distance' },
    { key: 'eta', header: 'ETA' },
    { key: 'traffic', header: 'Traffic Multiplier', render: (r: any) => <span style={{ color: r.traffic > 2 ? 'var(--color-status-error)' : r.traffic > 1.5 ? 'var(--color-status-warning)' : 'var(--color-status-ok)' }}>{r.traffic}×</span> },
    { key: 'ships', header: 'Active Shipments', align: 'right' as const },
    { key: 'risk', header: 'Risk Level', render: (r: any) => <SeverityBadge label={r.risk} severity={r.risk === 'high' ? 'critical' : r.risk === 'medium' ? 'warning' : 'ok'} /> },
  ]

  const routeData = [
    { route: 'Mumbai → Pune Hub',          status: 'active',    dist: '148 km',  eta: '3.2h',  traffic: 1.4, ships: 124, risk: 'low' },
    { route: 'Delhi NCR → Lucknow Hub',    status: 'congested', dist: '555 km',  eta: '11.8h', traffic: 2.8, ships: 89,  risk: 'high' },
    { route: 'Bangalore → Kochi Hub',      status: 'active',    dist: '540 km',  eta: '9.1h',  traffic: 1.2, ships: 67,  risk: 'low' },
    { route: 'Hyderabad → Jaipur Hub',     status: 'active',    dist: '1180 km', eta: '22h',   traffic: 1.6, ships: 43,  risk: 'medium' },
    { route: 'Chennai → Kolkata Hub',      status: 'active',    dist: '1660 km', eta: '31h',   traffic: 1.1, ships: 28,  risk: 'low' },
  ]

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-6)' }}>
      <div className="flex items-center justify-between">
        <div>
          <h1 style={{ fontSize: 18, fontWeight: 600, color: 'var(--color-text-primary)', letterSpacing: '-0.02em' }}>Digital Twin</h1>
          <p style={{ fontSize: 13, color: 'var(--color-text-muted)', marginTop: 'var(--space-1)', fontWeight: 500 }}>
            Live topology · {summary.warehouses} warehouses · {summary.hubs} hubs · {summary.routes} routes · {summary.readers} RFID readers
          </p>
        </div>
        <div className="flex items-center gap-4">
          <button 
            className="btn btn-primary"
            onClick={handleRunDiagnostics}
            disabled={runningAgents}
            style={{ 
              display: 'flex', alignItems: 'center', gap: 'var(--space-2)',
              cursor: runningAgents ? 'not-allowed' : 'pointer',
              opacity: runningAgents ? 0.7 : 1
            }}
          >
            <Zap size={14} />
            {runningAgents ? 'Running Diagnostics...' : 'Run Diagnostics'}
          </button>
          <div className="flex items-center gap-2" style={{ fontSize: 13, fontWeight: 500, color: 'var(--color-status-ok)' }}>
            <StatusDot status="ok" pulse />
            Live Sync
          </div>
        </div>
      </div>

      {/* Stat strip */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: 'var(--space-4)' }}>
        {[
          { label: 'Warehouses',     value: String(summary.warehouses),     sub: 'Live DB nodes', icon: Box },
          { label: 'Delivery Hubs',  value: String(summary.hubs),           sub: 'Operational', icon: Map },
          { label: 'Active Routes',  value: String(summary.routes),         sub: 'Active paths', icon: Route },
          { label: 'RFID Readers',   value: String(summary.readers),        sub: 'Telemetry readers', icon: Activity },
          { label: 'In-Transit',     value: '1,247',                        sub: 'shipments now', icon: Package },
        ].map((s) => (
          <StatTile key={s.label} label={s.label} value={s.value} subtext={s.sub} icon={s.icon} />
        ))}
      </div>

      {/* Flow canvas */}
      <div className="panel flex flex-col" style={{ height: 600, padding: 0, overflow: 'hidden' }}>
        <div className="panel-header" style={{ padding: '16px 24px', borderBottom: '1px solid var(--color-border-subtle)' }}>
          <span className="panel-title">Network Topology Graph</span>
          <div className="flex items-center gap-6" style={{ fontSize: 12, fontWeight: 500, color: 'var(--color-text-muted)' }}>
            <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <span style={{ display: 'inline-block', width: 24, height: 2, background: '#3b82f6', borderRadius: 2 }} /> Active route
            </span>
            <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <span style={{ display: 'inline-block', width: 24, height: 2, background: '#f59e0b', borderRadius: 2 }} /> Degraded
            </span>
          </div>
        </div>

        <div style={{ flex: 1, position: 'relative' }}>
          <NodeDetailPanel node={selectedNode} onClose={() => setSelectedNode(null)} />

          <ReactFlow
            nodes={nodes}
            edges={edges}
            onNodesChange={onNodesChange}
            onEdgesChange={onEdgesChange}
            onNodeClick={onNodeClick}
            nodeTypes={NODE_TYPES}
            fitView
            fitViewOptions={{ padding: 0.15 }}
            style={{ background: 'transparent' }}
            proOptions={{ hideAttribution: true }}
          >
            <Background variant={BackgroundVariant.Dots} gap={24} size={1} color="var(--color-border-subtle)" />
            <Controls style={{ background: 'var(--color-bg-secondary)', border: '1px solid var(--color-border-default)', borderRadius: 8, overflow: 'hidden' }} />
            <MiniMap
              style={{ background: 'var(--color-bg-secondary)', border: '1px solid var(--color-border-default)', borderRadius: 8, overflow: 'hidden' }}
              nodeColor={(n) => {
                if (n.type === 'warehouse') {
                  const util = (n.data as WHData).utilization
                  return util > 85 ? '#ef4444' : util > 70 ? '#f59e0b' : '#10b981'
                }
                return n.type === 'hub' ? '#8b5cf6' : '#3b82f6'
              }}
              maskColor="rgba(9, 9, 11, 0.7)"
            />
          </ReactFlow>
        </div>
      </div>

      {/* Route table */}
      <Panel title="Critical Routes" subtitle="Sorted by delay risk" noPad>
        <DataTable columns={routeColumns} rows={routeData} keyField="route" />
      </Panel>
    </div>
  )
}
