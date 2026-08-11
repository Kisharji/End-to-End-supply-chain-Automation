import { useState, useEffect, useCallback } from 'react'
import { Play, CheckCircle, XCircle, Clock, Zap } from 'lucide-react'
import { Panel, StatusDot, SeverityBadge } from '@/components/common/Panel'
import api from '@/lib/api'

type ScenarioType = 'demand_spike' | 'supplier_delay' | 'route_closure' | 'rfid_failure' | 'warehouse_fire' | 'truck_breakdown' | 'cyber_attack'
type Severity = 'low' | 'medium' | 'high' | 'critical'

interface ScenarioDef {
  type: ScenarioType
  label: string
  description: string
  icon: string
  defaultSeverity: Severity
  category: 'operational' | 'supply' | 'infrastructure' | 'security'
}

const SCENARIOS: ScenarioDef[] = [
  { type: 'demand_spike',    label: 'Demand Spike',     description: 'Sudden surge in order volume (festive season, viral product)', icon: '📈', defaultSeverity: 'high', category: 'operational' },
  { type: 'supplier_delay',  label: 'Supplier Delay',   description: 'Key supplier fails to deliver on time — inventory at risk', icon: '🚢', defaultSeverity: 'high', category: 'supply' },
  { type: 'route_closure',   label: 'Route Closure',    description: 'Highway blocked — all shipments on that lane rerouted', icon: '🚧', defaultSeverity: 'medium', category: 'operational' },
  { type: 'rfid_failure',    label: 'RFID Failure',     description: 'RFID reader/ESP32 outage causing inventory blind spot', icon: '📡', defaultSeverity: 'medium', category: 'infrastructure' },
  { type: 'warehouse_fire',  label: 'Warehouse Fire',   description: 'Critical safety event requiring immediate evacuation', icon: '🔥', defaultSeverity: 'critical', category: 'infrastructure' },
  { type: 'truck_breakdown', label: 'Vehicle Breakdown',description: 'In-transit truck breakdown — shipments stranded mid-route', icon: '🚛', defaultSeverity: 'medium', category: 'operational' },
  { type: 'cyber_attack',    label: 'Cyber Attack',     description: 'Ransomware or DDoS event targeting WMS systems', icon: '🛡️', defaultSeverity: 'critical', category: 'security' },
]

const IMPACT_MAP: Record<ScenarioType, Record<string, string>> = {
  demand_spike:    { 'Affected SKUs': '47', 'Demand Increase': '+340%', 'Stockout Risk': '12 SKUs in <6h', 'Action': 'Emergency restock triggered' },
  supplier_delay:  { 'Delayed Shipments': '18', 'Avg Delay': '3.2 days', 'At-risk inventory': '₹14.2L', 'Action': 'Alternate supplier queued' },
  route_closure:   { 'Affected Routes': '3', 'Detour Distance': '+180 km', 'Delay Added': '4.5h', 'Action': 'Route optimizer running' },
  rfid_failure:    { 'Offline Readers': '4', 'Blind Zone': 'Z02–Z04', 'Affected SKUs': '128', 'Action': 'Manual scan fallback' },
  warehouse_fire:  { 'Evacuation': 'Required', 'Affected Inventory': '23%', 'Orders Impacted': '340', 'Action': 'Emergency reroute active' },
  truck_breakdown: { 'Vehicle': 'MH-01-AB-2234', 'In-transit Orders': '12', 'Location': 'NH48 km 142', 'Action': 'Rescue vehicle dispatched' },
  cyber_attack:    { 'Systems Affected': 'WMS, OMS', 'Downtime Est.': '2–4h', 'Orders Frozen': '890', 'Action': 'Incident response activated' },
}

interface ActiveScenario {
  id: string; type: ScenarioType; label: string; severity: Severity
  startedAt: string; status: 'active' | 'resolved'; impact: Record<string, string>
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
        const def = SCENARIOS.find(def => def.type === s.type)
        return {
          id: s.id,
          type: s.type,
          label: def ? def.label : s.type.replace('_', ' '),
          severity: s.severity,
          startedAt: s.created_at ? new Date(s.created_at).toLocaleTimeString() : 'N/A',
          status: s.status,
          impact: IMPACT_MAP[s.type as ScenarioType] || {}
        }
      })
      setActive(activeList)

      const recsResponse = await api.get('/agents/recommendations?limit=4')
      setRecs(recsResponse.data.recommendations || [])
    } catch (err) {
      console.error("Failed to fetch active scenarios", err)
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
        console.error("Failed to load warehouses list", err)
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
        severity: severity,
        duration_hours: duration,
        parameters: {}
      })
      await fetchActiveScenarios()
      setSelected(null)
    } catch (err) {
      console.error("Failed to inject scenario", err)
    } finally {
      setInjecting(false)
    }
  }

  const resolve = async (id: string) => {
    try {
      await api.post(`/scenarios/${id}/resolve`)
      await fetchActiveScenarios()
    } catch (err) {
      console.error("Failed to resolve scenario", err)
    }
  }

  const catColors: Record<string, string> = {
    operational: 'var(--color-accent-blue)', supply: 'var(--color-status-warning)',
    infrastructure: 'var(--color-status-error)', security: 'var(--color-accent-purple)',
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
      <div>
        <h1 style={{ fontSize: 14, fontWeight: 600, color: 'var(--color-text-primary)' }}>Scenario Injection Engine</h1>
        <p style={{ fontSize: 11, color: 'var(--color-text-muted)', marginTop: 2 }}>
          Simulate disruptions to test AI agent response, resilience, and recovery playbooks
        </p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 340px', gap: 8 }}>
        {/* Scenario grid */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          <Panel title="Available Scenarios" subtitle="7 disruption types">
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 6 }}>
              {SCENARIOS.map((s) => {
                const isSelected = selected?.type === s.type
                return (
                  <div
                    key={s.type}
                    onClick={() => { setSelected(s); setSeverity(s.defaultSeverity) }}
                    style={{
                      padding: '10px 12px', borderRadius: 4, cursor: 'pointer',
                      background: isSelected ? 'var(--color-bg-active)' : 'var(--color-bg-secondary)',
                      border: `1px solid ${isSelected ? 'var(--color-accent-blue)' : 'var(--color-border-default)'}`,
                      transition: 'all 0.15s',
                    }}
                  >
                    <div className="flex items-center gap-2 mb-1">
                      <span style={{ fontSize: 16 }}>{s.icon}</span>
                      <span style={{ fontSize: 12, fontWeight: 500, color: 'var(--color-text-primary)' }}>{s.label}</span>
                      <span style={{ marginLeft: 'auto', fontSize: 9, color: catColors[s.category], textTransform: 'uppercase', fontWeight: 600 }}>
                        {s.category}
                      </span>
                    </div>
                    <p style={{ fontSize: 11, color: 'var(--color-text-muted)', lineHeight: 1.5 }}>{s.description}</p>
                  </div>
                )
              })}
            </div>
          </Panel>

          {/* Active scenarios */}
          {active.length > 0 && (
            <Panel title="Active Scenarios" subtitle={`${active.filter(s => s.status === 'active').length} running`} noPad>
              <table className="data-table">
                <thead><tr>
                  <th>Type</th><th>Severity</th><th>Started</th><th>Status</th><th style={{ textAlign: 'right' }}>Action</th>
                </tr></thead>
                <tbody>
                  {active.map((sc) => (
                    <tr key={sc.id}>
                      <td style={{ fontWeight: 500 }}>{sc.label}</td>
                      <td><SeverityBadge label={sc.severity} severity={sc.severity === 'critical' ? 'critical' : sc.severity === 'high' ? 'high' : sc.severity === 'medium' ? 'warning' : 'neutral'} /></td>
                      <td style={{ fontSize: 11, fontFamily: 'var(--font-mono)', color: 'var(--color-text-muted)' }}>{sc.startedAt}</td>
                      <td>
                        <div className="flex items-center gap-1.5">
                          <StatusDot status={sc.status === 'active' ? 'warning' : 'ok'} pulse={sc.status === 'active'} />
                          <span style={{ fontSize: 11, textTransform: 'capitalize' }}>{sc.status}</span>
                        </div>
                      </td>
                      <td style={{ textAlign: 'right' }}>
                        {sc.status === 'active' && (
                          <button className="btn btn-ghost" style={{ fontSize: 10, padding: '2px 7px' }} onClick={() => resolve(sc.id)}>
                            <CheckCircle size={11} /> Resolve
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </Panel>
          )}
          
          {/* Agent Reactions feed */}
          {recs.length > 0 && active.length > 0 && (
            <Panel title="Live Agent Responses" subtitle="AI reactions to current scenarios" noPad>
              <div style={{ display: 'flex', flexDirection: 'column', padding: '0 12px 12px' }}>
                {recs.map(rec => (
                  <div key={rec.id} style={{ 
                    marginTop: 12, padding: '10px 12px', background: 'var(--color-bg-secondary)', 
                    borderRadius: 6, borderLeft: '3px solid var(--color-accent-blue)' 
                  }}>
                    <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--color-text-primary)' }}>{rec.title}</div>
                    <div style={{ fontSize: 11, color: 'var(--color-text-muted)', marginTop: 4, lineHeight: 1.4 }}>{rec.rationale}</div>
                    <div style={{ fontSize: 10, color: 'var(--color-text-disabled)', marginTop: 6, display: 'flex', gap: 8 }}>
                      <span style={{ textTransform: 'uppercase', letterSpacing: '0.05em' }}>{rec.type.replace('_', ' ')}</span>
                      <span>·</span>
                      <span>{Math.round(rec.confidence_score * 100)}% Confidence</span>
                    </div>
                  </div>
                ))}
              </div>
            </Panel>
          )}
        </div>

        {/* Inject panel */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          <Panel title="Inject Scenario">
            {!selected ? (
              <div style={{ textAlign: 'center', padding: '24px 0', color: 'var(--color-text-muted)', fontSize: 12 }}>
                ← Select a scenario type to configure injection
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                <div style={{ padding: '10px 12px', background: 'var(--color-bg-secondary)', borderRadius: 4, border: '1px solid var(--color-border-subtle)' }}>
                  <div className="flex items-center gap-2 mb-1">
                    <span style={{ fontSize: 18 }}>{selected.icon}</span>
                    <span style={{ fontWeight: 600, fontSize: 13 }}>{selected.label}</span>
                  </div>
                  <p style={{ fontSize: 11, color: 'var(--color-text-muted)' }}>{selected.description}</p>
                </div>

                {[
                  { label: 'Severity', field: (
                    <select value={severity} onChange={e => setSeverity(e.target.value as Severity)}
                      style={{ width: '100%', padding: '5px 8px', borderRadius: 3, background: 'var(--color-bg-canvas)', border: '1px solid var(--color-border-default)', color: 'var(--color-text-primary)', fontSize: 12, outline: 'none' }}>
                      {['low','medium','high','critical'].map(s => <option key={s} value={s}>{s.charAt(0).toUpperCase()+s.slice(1)}</option>)}
                    </select>
                  )},
                  { label: 'Target Warehouse', field: (
                    <select value={warehouse} onChange={e => setWarehouse(e.target.value)}
                      style={{ width: '100%', padding: '5px 8px', borderRadius: 3, background: 'var(--color-bg-canvas)', border: '1px solid var(--color-border-default)', color: 'var(--color-text-primary)', fontSize: 12, outline: 'none' }}>
                      <option value="All warehouses">All warehouses</option>
                      {warehousesList.map(w => (
                        <option key={w.id} value={w.id}>{w.name}</option>
                      ))}
                    </select>
                  )},
                  { label: `Duration: ${duration}h`, field: (
                    <input type="range" min={1} max={24} value={duration} onChange={e => setDuration(Number(e.target.value))}
                      style={{ width: '100%', accentColor: 'var(--color-accent-blue)' }} />
                  )},
                ].map(({ label, field }) => (
                  <div key={label}>
                    <div style={{ fontSize: 11, fontWeight: 500, color: 'var(--color-text-secondary)', marginBottom: 4 }}>{label}</div>
                    {field}
                  </div>
                ))}

                {/* Impact preview */}
                <div style={{ padding: '8px 10px', background: 'rgba(248,81,73,0.06)', border: '1px solid rgba(248,81,73,0.2)', borderRadius: 4 }}>
                  <div style={{ fontSize: 10, fontWeight: 600, color: 'var(--color-status-error)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 6 }}>Predicted Impact</div>
                  {Object.entries(IMPACT_MAP[selected.type]).map(([k, v]) => (
                    <div key={k} className="flex justify-between" style={{ fontSize: 11, marginBottom: 3 }}>
                      <span style={{ color: 'var(--color-text-muted)' }}>{k}</span>
                      <span style={{ fontWeight: 500 }}>{v}</span>
                    </div>
                  ))}
                </div>

                <button
                  className="btn btn-primary"
                  style={{ width: '100%', justifyContent: 'center', padding: '8px 0', opacity: injecting ? 0.7 : 1 }}
                  onClick={handleInject}
                  disabled={injecting}
                >
                  {injecting ? (
                    <><div style={{ width: 12, height: 12, border: '2px solid rgba(255,255,255,0.3)', borderTopColor: '#fff', borderRadius: '50%', animation: 'spin 0.7s linear infinite' }} /> Injecting…</>
                  ) : (
                    <><Zap size={13} /> Inject Scenario</>
                  )}
                </button>

                <button className="btn btn-ghost" style={{ width: '100%', justifyContent: 'center', fontSize: 11 }} onClick={() => setSelected(null)}>
                  Cancel
                </button>
              </div>
            )}
          </Panel>

          {/* Quick guide */}
          <Panel title="How it works">
            <div style={{ fontSize: 11, color: 'var(--color-text-muted)', lineHeight: 1.7, display: 'flex', flexDirection: 'column', gap: 8 }}>
              {[
                ['1. Select scenario', 'Choose the disruption type you want to simulate'],
                ['2. Configure', 'Set severity, target warehouse, and duration'],
                ['3. Inject', 'Alert is created in DB; AI agents receive it'],
                ['4. Observe', 'Watch agent recommendations appear in real-time'],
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

      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  )
}
