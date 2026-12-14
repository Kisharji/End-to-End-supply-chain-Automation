import { useState, useEffect, useCallback } from 'react'
import {
  CheckCircle, Zap, TrendingUp, PackageCheck, RouteOff,
  Radio, Flame, Truck, ShieldAlert,
} from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import { Panel, StatusDot, SeverityBadge } from '@/components/common/Panel'
import api from '@/lib/api'

type ScenarioType = 'demand_spike' | 'supplier_delay' | 'route_closure' | 'rfid_failure' | 'warehouse_fire' | 'truck_breakdown' | 'cyber_attack'
type Severity = 'low' | 'medium' | 'high' | 'critical'

interface ScenarioDef {
  type: ScenarioType
  label: string
  description: string
  icon: LucideIcon
  defaultSeverity: Severity
  category: 'operational' | 'supply' | 'infrastructure' | 'security'
}

const SCENARIOS: ScenarioDef[] = [
  { type: 'demand_spike', label: 'Demand Spike', description: 'Sudden surge in order volume (festive season, viral product)', icon: TrendingUp, defaultSeverity: 'high', category: 'operational' },
  { type: 'supplier_delay', label: 'Supplier Delay', description: 'Key supplier fails to deliver on time — inventory at risk', icon: PackageCheck, defaultSeverity: 'high', category: 'supply' },
  { type: 'route_closure', label: 'Route Closure', description: 'Highway blocked — all shipments on that lane rerouted', icon: RouteOff, defaultSeverity: 'medium', category: 'operational' },
  { type: 'rfid_failure', label: 'RFID Failure', description: 'RFID reader/ESP32 outage causing inventory blind spot', icon: Radio, defaultSeverity: 'medium', category: 'infrastructure' },
  { type: 'warehouse_fire', label: 'Warehouse Fire', description: 'Critical safety event requiring immediate evacuation', icon: Flame, defaultSeverity: 'critical', category: 'infrastructure' },
  { type: 'truck_breakdown', label: 'Vehicle Breakdown', description: 'In-transit truck breakdown — shipments stranded mid-route', icon: Truck, defaultSeverity: 'medium', category: 'operational' },
  { type: 'cyber_attack', label: 'Cyber Attack', description: 'Ransomware or DDoS event targeting WMS systems', icon: ShieldAlert, defaultSeverity: 'critical', category: 'security' },
]

const IMPACT_MAP: Record<ScenarioType, Record<string, string>> = {
  demand_spike: { 'Affected SKUs': '47', 'Demand Increase': '+340%', 'Stockout Risk': '12 SKUs in <6h', Action: 'Emergency restock triggered' },
  supplier_delay: { 'Delayed Shipments': '18', 'Avg Delay': '3.2 days', 'At-risk inventory': '₹14.2L', Action: 'Alternate supplier queued' },
  route_closure: { 'Affected Routes': '3', 'Detour Distance': '+180 km', 'Delay Added': '4.5h', Action: 'Route optimizer running' },
  rfid_failure: { 'Offline Readers': '4', 'Blind Zone': 'Z02–Z04', 'Affected SKUs': '128', Action: 'Manual scan fallback' },
  warehouse_fire: { Evacuation: 'Required', 'Affected Inventory': '23%', 'Orders Impacted': '340', Action: 'Emergency reroute active' },
  truck_breakdown: { Vehicle: 'MH-01-AB-2234', 'In-transit Orders': '12', Location: 'NH48 km 142', Action: 'Rescue vehicle dispatched' },
  cyber_attack: { 'Systems Affected': 'WMS, OMS', 'Downtime Est.': '2–4h', 'Orders Frozen': '890', Action: 'Incident response activated' },
}

interface ActiveScenario {
  id: string
  type: ScenarioType
  label: string
  severity: Severity
  startedAt: string
  status: 'active' | 'resolved'
  impact: Record<string, string>
}

interface Warehouse {
  id: string
  name: string
}

export default function ScenariosPage() {
  const [selected, setSelected] = useState<ScenarioDef | null>(null)
  const [severity, setSeverity] = useState<Severity>('medium')
  const [warehouse, setWarehouse] = useState('All warehouses')
  const [duration, setDuration] = useState(4)
  const [injecting, setInjecting] = useState(false)
  const [active, setActive] = useState<ActiveScenario[]>([])
  const [recs, setRecs] = useState<any[]>([])
  const [warehousesList, setWarehousesList] = useState<Warehouse[]>([])

  const fetchActiveScenarios = useCallback(async () => {
    try {
      const response = await api.get('/scenarios/active')
      const activeList = response.data.scenarios.map((s: any) => {
        const def = SCENARIOS.find((d) => d.type === s.type)
        return {
          id: s.id,
          type: s.type,
          label: def ? def.label : s.type.replace('_', ' '),
          severity: s.severity,
          startedAt: s.created_at ? new Date(s.created_at).toLocaleTimeString() : 'N/A',
          status: s.status,
          impact: IMPACT_MAP[s.type as ScenarioType] || {},
        }
      })
      setActive(activeList)

      const recsResponse = await api.get('/agents/recommendations?limit=4')
      setRecs(recsResponse.data.recommendations || [])
    } catch (err) {
      console.error('Failed to fetch active scenarios', err)
    }
  }, [])

  useEffect(() => {
    fetchActiveScenarios()
  }, [fetchActiveScenarios])

  useEffect(() => {
    const fetchWarehouses = async () => {
      try {
        const response = await api.get('/warehouses/')
        setWarehousesList(response.data.warehouses || [])
      } catch (err) {
        console.error('Failed to load warehouses list', err)
      }
    }
    fetchWarehouses()
  }, [])

  const handleInject = async () => {
    if (!selected) return
    setInjecting(true)
    try {
      const warehouseId = warehouse === 'All warehouses' ? null : warehouse
      await api.post('/scenarios/inject', {
        type: selected.type,
        warehouse_id: warehouseId,
        severity,
        duration_hours: duration,
        parameters: {},
      })
      await fetchActiveScenarios()
      setSelected(null)
    } catch (err) {
      console.error('Failed to inject scenario', err)
    } finally {
      setInjecting(false)
    }
  }

  const resolve = async (id: string) => {
    try {
      await api.post(`/scenarios/${id}/resolve`)
      await fetchActiveScenarios()
    } catch (err) {
      console.error('Failed to resolve scenario', err)
    }
  }

  const catColors: Record<string, string> = {
    operational: 'var(--color-accent-blue)',
    supply: 'var(--color-status-warning)',
    infrastructure: 'var(--color-status-error)',
    security: 'var(--color-accent-purple)',
  }

  return (
    <div className="flex flex-col gap-4">
      <div>
        <h1 style={{ fontSize: 18, fontWeight: 600, color: 'var(--color-text-primary)', letterSpacing: '-0.01em' }}>
          Scenario Injection Engine
        </h1>
        <p style={{ fontSize: 12, color: 'var(--color-text-muted)', marginTop: 2 }}>
          Simulate supply chain disruptions to test AI agent response, resilience, and recovery playbooks
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 items-start">
        <div className="flex flex-col gap-4 lg:col-span-2">
          <Panel title="Available Scenarios" subtitle="7 disruption types">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {SCENARIOS.map((s) => {
                const isSelected = selected?.type === s.type
                const Icon = s.icon
                return (
                  <button
                    key={s.type}
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => {
                      setSelected(s)
                      setSeverity(s.defaultSeverity)
                    }}
                    className="text-left rounded-md p-3 transition-colors hover:border-[var(--color-border-strong)]"
                    style={{
                      background: isSelected ? 'var(--color-bg-active)' : 'var(--color-bg-secondary)',
                      border: `1px solid ${isSelected ? 'var(--color-accent-primary)' : 'var(--color-border-default)'}`,
                    }}
                  >
                    <div className="flex items-center gap-2 mb-1.5">
                      <Icon size={16} aria-hidden="true" style={{ color: catColors[s.category], flexShrink: 0 }} />
                      <span style={{ fontSize: 13, fontWeight: 600, color: 'var(--color-text-primary)' }}>{s.label}</span>
                      <span
                        className="ml-auto uppercase"
                        style={{ fontSize: 10, color: catColors[s.category], fontWeight: 600, letterSpacing: '0.04em' }}
                      >
                        {s.category}
                      </span>
                    </div>
                    <p style={{ fontSize: 12, color: 'var(--color-text-muted)', lineHeight: 1.45 }}>{s.description}</p>
                  </button>
                )
              })}
            </div>
          </Panel>

          {active.length > 0 && (
            <Panel title="Active Scenarios" subtitle={`${active.filter((s) => s.status === 'active').length} running`} noPad>
              <div className="data-table-container">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Type</th>
                      <th>Severity</th>
                      <th>Started</th>
                      <th>Status</th>
                      <th style={{ textAlign: 'right' }}>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {active.map((sc) => (
                      <tr key={sc.id}>
                        <td style={{ fontWeight: 500 }}>{sc.label}</td>
                        <td>
                          <SeverityBadge
                            label={sc.severity}
                            severity={sc.severity === 'critical' ? 'critical' : sc.severity === 'high' ? 'high' : sc.severity === 'medium' ? 'warning' : 'neutral'}
                          />
                        </td>
                        <td className="tabular-nums" style={{ fontSize: 11, fontFamily: 'var(--font-mono)', color: 'var(--color-text-muted)' }}>
                          {sc.startedAt}
                        </td>
                        <td>
                          <div className="flex items-center gap-1.5">
                            <StatusDot status={sc.status === 'active' ? 'warning' : 'ok'} pulse={sc.status === 'active'} />
                            <span style={{ fontSize: 12, textTransform: 'capitalize' }}>{sc.status}</span>
                          </div>
                        </td>
                        <td style={{ textAlign: 'right' }}>
                          {sc.status === 'active' && (
                            <button
                              type="button"
                              className="btn btn-ghost"
                              style={{ fontSize: 11, padding: '3px 8px', minHeight: 26 }}
                              onClick={() => resolve(sc.id)}
                            >
                              <CheckCircle size={12} aria-hidden="true" /> Resolve
                            </button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Panel>
          )}

          {recs.length > 0 && active.length > 0 && (
            <Panel title="Live Agent Responses" subtitle="AI reactions to current scenarios">
              <div className="flex flex-col gap-2.5">
                {recs.map((rec) => (
                  <div
                    key={rec.id}
                    className="rounded-md p-3"
                    style={{
                      background: 'var(--color-bg-secondary)',
                      border: '1px solid var(--color-border-subtle)',
                      borderLeft: '3px solid var(--color-accent-primary)',
                    }}
                  >
                    <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--color-text-primary)' }}>{rec.title}</div>
                    <div style={{ fontSize: 12, color: 'var(--color-text-secondary)', marginTop: 4, lineHeight: 1.45 }}>{rec.rationale}</div>
                    <div className="flex items-center gap-2 mt-2" style={{ fontSize: 10, color: 'var(--color-text-muted)' }}>
                      <span className="uppercase tracking-wider">{rec.type.replace('_', ' ')}</span>
                      <span>·</span>
                      <span className="tabular-nums">{Math.round(rec.confidence_score * 100)}% Confidence</span>
                    </div>
                  </div>
                ))}
              </div>
            </Panel>
          )}
        </div>

        {/* Inject configuration sidebar */}
        <div className="flex flex-col gap-4">
          <Panel title="Inject Scenario">
            {!selected ? (
              <div className="py-6 text-center text-xs" style={{ color: 'var(--color-text-muted)' }}>
                Select a scenario card to configure disruption parameters.
              </div>
            ) : (
              <div className="flex flex-col gap-3">
                <div className="rounded-md p-3" style={{ background: 'var(--color-bg-secondary)', border: '1px solid var(--color-border-subtle)' }}>
                  <div className="flex items-center gap-2 mb-1">
                    <selected.icon size={16} aria-hidden="true" style={{ color: catColors[selected.category] }} />
                    <span style={{ fontWeight: 600, fontSize: 13 }}>{selected.label}</span>
                  </div>
                  <p style={{ fontSize: 12, color: 'var(--color-text-muted)' }}>{selected.description}</p>
                </div>

                <div>
                  <label htmlFor="scenario-severity" className="block mb-1" style={{ fontSize: 11, fontWeight: 500, color: 'var(--color-text-secondary)' }}>
                    Severity
                  </label>
                  <select
                    id="scenario-severity"
                    value={severity}
                    onChange={(e) => setSeverity(e.target.value as Severity)}
                    className="control-select"
                  >
                    {['low', 'medium', 'high', 'critical'].map((s) => (
                      <option key={s} value={s}>{s.charAt(0).toUpperCase() + s.slice(1)}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="scenario-warehouse" className="block mb-1" style={{ fontSize: 11, fontWeight: 500, color: 'var(--color-text-secondary)' }}>
                    Target Warehouse
                  </label>
                  <select
                    id="scenario-warehouse"
                    value={warehouse}
                    onChange={(e) => setWarehouse(e.target.value)}
                    className="control-select"
                  >
                    <option value="All warehouses">All warehouses</option>
                    {warehousesList.map((w) => (
                      <option key={w.id} value={w.id}>{w.name}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="scenario-duration" className="block mb-1 tabular-nums" style={{ fontSize: 11, fontWeight: 500, color: 'var(--color-text-secondary)' }}>
                    Duration: {duration}h
                  </label>
                  <input
                    id="scenario-duration"
                    type="range"
                    min={1}
                    max={24}
                    value={duration}
                    onChange={(e) => setDuration(Number(e.target.value))}
                    className="w-full"
                    style={{ accentColor: 'var(--color-accent-primary)' }}
                  />
                </div>

                <div
                  className="rounded-md p-3"
                  style={{ background: 'rgba(239, 68, 68, 0.08)', border: '1px solid rgba(239, 68, 68, 0.25)' }}
                >
                  <div style={{ fontSize: 10, fontWeight: 600, color: 'var(--color-status-error)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 6 }}>
                    Predicted Impact
                  </div>
                  {Object.entries(IMPACT_MAP[selected.type]).map(([k, v]) => (
                    <div key={k} className="flex justify-between gap-2 text-xs mb-1 last:mb-0">
                      <span style={{ color: 'var(--color-text-muted)' }}>{k}</span>
                      <span className="font-medium tabular-nums">{v}</span>
                    </div>
                  ))}
                </div>

                <button
                  type="button"
                  className="btn btn-primary w-full"
                  onClick={handleInject}
                  disabled={injecting}
                >
                  <Zap size={14} aria-hidden="true" />
                  {injecting ? 'Injecting…' : 'Inject Scenario'}
                </button>

                <button type="button" className="btn btn-ghost w-full" onClick={() => setSelected(null)}>
                  Cancel
                </button>
              </div>
            )}
          </Panel>

          <Panel title="How It Works">
            <div className="flex flex-col gap-2.5 text-xs" style={{ color: 'var(--color-text-muted)', lineHeight: 1.55 }}>
              {[
                ['1. Select scenario', 'Choose the disruption type to simulate'],
                ['2. Configure', 'Set severity, target warehouse, and duration'],
                ['3. Inject', 'Alert is persisted so monitoring agents detect it'],
                ['4. Observe', 'Review generated recommendations and impact'],
                ['5. Resolve', 'Mark scenario resolved to restore normal state'],
              ].map(([step, desc]) => (
                <div key={step}>
                  <div style={{ fontWeight: 600, color: 'var(--color-text-secondary)' }}>{step}</div>
                  <div>{desc}</div>
                </div>
              ))}
            </div>
          </Panel>
        </div>
      </div>
    </div>
  )
}
