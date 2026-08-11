import { useState, useEffect, useCallback } from 'react'
import { Panel, StatusDot, SeverityBadge } from '@/components/common/Panel'
import { DataTable } from '@/components/common/DataTable'
import type { Column } from '@/components/common/DataTable'
import { CheckCircle, XCircle, Clock, PlayCircle, RefreshCw, Zap } from 'lucide-react'
import api from '@/lib/api'

interface Agent {
  name: string; label: string; status: 'ok' | 'warning' | 'error'
  last_run: string; actions_today: number; pending_recommendations: number; description: string
}

interface Recommendation {
  id: string; type: string; title: string; rationale: string
  confidence_score: number; estimated_impact: any; status: 'pending' | 'approved' | 'rejected'
  created_at: string; decided_by?: string
}

const REC_COLS: Column<Recommendation>[] = [
  {
    key: 'type', header: 'Type', width: 130,
    render: (r) => <span style={{ fontFamily: 'var(--font-mono)', fontSize: 11, color: 'var(--color-text-muted)' }}>{r.type}</span>,
  },
  {
    key: 'title', header: 'Recommendation',
    render: (r) => (
      <div>
        <div style={{ fontSize: 12 }}>{r.title}</div>
        <div style={{ fontSize: 10, color: 'var(--color-text-muted)', marginTop: 2 }}>{r.rationale}</div>
      </div>
    ),
  },
  {
    key: 'confidence', header: 'Confidence', width: 90, align: 'right',
    render: (r) => {
      const conf = Math.round(r.confidence_score * 100)
      return (
        <span style={{ fontSize: 12, fontVariantNumeric: 'tabular-nums', color: conf > 90 ? 'var(--color-status-ok)' : conf > 75 ? 'var(--color-status-warning)' : 'var(--color-text-muted)' }}>
          {conf}%
        </span>
      )
    },
  },
  {
    key: 'impact', header: 'Impact', width: 160,
    render: (r) => <span style={{ fontSize: 11, color: 'var(--color-text-muted)' }}>{JSON.stringify(r.estimated_impact || {}).replace(/[{}"']/g, '').replace(/:/g, ': ')}</span>,
  },
  {
    key: 'status', header: 'Status', width: 85,
    render: (r) => <SeverityBadge label={r.status} severity={r.status === 'approved' ? 'ok' : r.status === 'rejected' ? 'neutral' : 'warning'} />,
  },
  { key: 'created_at', header: 'Time', width: 75, render: (r) => <span style={{ fontSize: 11, color: 'var(--color-text-muted)' }}>{r.created_at ? new Date(r.created_at).toLocaleTimeString() : ''}</span> },
]

export default function AIAgentsPage() {
  const [agents, setAgents] = useState<Agent[]>([])
  const [recs, setRecs] = useState<Recommendation[]>([])
  const [running, setRunning] = useState(false)
  const [tab, setTab] = useState<'agents' | 'pending' | 'autonomous'>('agents')

  const fetchData = useCallback(async () => {
    try {
      const [agentRes, recsRes] = await Promise.all([
        api.get('/agents/status'),
        api.get('/agents/recommendations')
      ])
      setAgents(agentRes.data.agents || [])
      setRecs(recsRes.data.recommendations || [])
    } catch (err) {
      console.error("Failed to load agent data", err)
    }
  }, [])

  useEffect(() => {
    fetchData()
    const interval = setInterval(fetchData, 5000)
    return () => clearInterval(interval)
  }, [fetchData])

  const handleApprove = async (id: string) => {
    try {
      await api.post(`/agents/recommendations/${id}/approve`)
      fetchData()
    } catch (err) {
      console.error(err)
    }
  }

  const handleReject  = async (id: string) => {
    try {
      await api.post(`/agents/recommendations/${id}/reject`)
      fetchData()
    } catch (err) {
      console.error(err)
    }
  }

  const runAll = async () => {
    setRunning(true)
    try {
      await api.post('/agents/run')
      fetchData()
      // Move to pending tab if any exist, otherwise autonomous
      setTab('pending')
    } catch (err) {
      console.error(err)
    } finally {
      setRunning(false)
    }
  }

  const pendingList = recs.filter(r => r.status === 'pending')
  const autonomousList = recs.filter(r => r.status === 'approved' && r.decided_by === 'auto_agent')

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
      <div className="flex items-center justify-between">
        <div>
          <h1 style={{ fontSize: 14, fontWeight: 600, color: 'var(--color-text-primary)' }}>AI Agent System</h1>
          <p style={{ fontSize: 11, color: 'var(--color-text-muted)', marginTop: 2 }}>
            7 autonomous agents · Rule-based + ML reasoning · Human-in-the-loop approvals
          </p>
        </div>
        <div className="flex items-center gap-2">
          {pendingList.length > 0 && <SeverityBadge label={`${pendingList.length} pending approvals`} severity="warning" />}
          <button className="btn btn-primary" onClick={runAll} disabled={running}>
            {running
              ? <><div style={{ width: 12, height: 12, border: '2px solid rgba(255,255,255,0.3)', borderTopColor: '#fff', borderRadius: '50%', animation: 'spin 0.7s linear infinite' }} />Running…</>
              : <><RefreshCw size={12} />Run All Agents</>
            }
          </button>
        </div>
      </div>

      {/* Agent health grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: 6 }}>
        {agents.map(a => (
          <div key={a.name} className="stat-tile" style={{ cursor: 'default' }}>
            <div className="flex items-center gap-1.5 mb-1">
              <StatusDot status={a.status} pulse={a.status === 'ok'} />
              <span style={{ fontSize: 10, fontWeight: 600, color: 'var(--color-text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                {a.status}
              </span>
            </div>
            <div style={{ fontSize: 11, fontFamily: 'var(--font-mono)', color: 'var(--color-text-secondary)', marginBottom: 3 }}>
              {a.name.replace('_agent', '')}
            </div>
            <div style={{ fontSize: 10, color: 'var(--color-text-muted)' }}>{a.last_run}</div>
            {a.pending_recommendations > 0 && (
              <div style={{ marginTop: 3 }}>
                <SeverityBadge label={`${a.pending_recommendations} rec`} severity="warning" />
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Tab: Agent details / Recommendations */}
      <div className="panel" style={{ padding: 0 }}>
        <div className="tab-bar" style={{ paddingLeft: 12 }}>
          <button className={`tab-item ${tab === 'agents' ? 'active' : ''}`} onClick={() => setTab('agents')}>Agent Roster</button>
          <button className={`tab-item ${tab === 'pending' ? 'active' : ''}`} onClick={() => setTab('pending')}>
            Pending Human Approval {pendingList.length > 0 && <span style={{ marginLeft: 4, background: 'var(--color-status-warning)', color: '#0d1117', borderRadius: 8, padding: '0 5px', fontSize: 10, fontWeight: 700 }}>{pendingList.length}</span>}
          </button>
          <button className={`tab-item ${tab === 'autonomous' ? 'active' : ''}`} onClick={() => setTab('autonomous')}>
            Autonomous Actions {autonomousList.length > 0 && <span style={{ marginLeft: 4, background: 'rgba(63,185,80,0.2)', color: 'var(--color-status-ok)', borderRadius: 8, padding: '0 5px', fontSize: 10, fontWeight: 700 }}>{autonomousList.length}</span>}
          </button>
        </div>

        {tab === 'agents' && (
          <table className="data-table">
            <thead><tr>
              <th style={{ width: 28 }}></th><th>Agent</th><th>Description</th>
              <th style={{ width: 90 }}>Last Run</th><th style={{ width: 90, textAlign: 'right' }}>Actions Today</th><th style={{ width: 80 }}>State</th>
            </tr></thead>
            <tbody>
              {agents.map(a => (
                <tr key={a.name}>
                  <td><StatusDot status={a.status} pulse={a.status === 'ok'} /></td>
                  <td><span style={{ fontFamily: 'var(--font-mono)', fontSize: 11 }}>{a.name}</span></td>
                  <td style={{ color: 'var(--color-text-muted)', fontSize: 11 }}>{a.description}</td>
                  <td style={{ fontSize: 11, color: 'var(--color-text-muted)' }}>{a.last_run}</td>
                  <td style={{ textAlign: 'right', fontVariantNumeric: 'tabular-nums' }}>{a.actions_today}</td>
                  <td><SeverityBadge label={a.status} severity={a.status === 'ok' ? 'ok' : 'warning'} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        )}

        {tab === 'pending' && (
          <div>
            {pendingList.length === 0 ? (
               <div style={{ padding: 40, textAlign: 'center', color: 'var(--color-text-muted)' }}>No sensitive actions pending human approval.</div>
            ) : (
              <div style={{ padding: '8px 12px', background: 'rgba(210,153,34,0.06)' }}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                  {pendingList.map(r => (
                    <div key={r.id} style={{
                      display: 'flex', alignItems: 'center', gap: 8, padding: '12px 14px',
                      background: 'var(--color-bg-secondary)', borderRadius: 4,
                      border: '1px solid var(--color-border-subtle)',
                    }}>
                      <div style={{ flex: 1 }}>
                        <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--color-text-primary)' }}>{r.title}</div>
                        <div style={{ fontSize: 12, color: 'var(--color-text-muted)', marginTop: 4 }}>
                          {r.rationale}
                        </div>
                        <div style={{ display: 'flex', gap: 16, marginTop: 8, fontSize: 11, color: 'var(--color-text-secondary)' }}>
                           <span><b style={{ color: 'var(--color-text-primary)'}}>Type:</b> {r.type}</span>
                           <span><b style={{ color: 'var(--color-text-primary)'}}>Confidence:</b> {Math.round(r.confidence_score * 100)}%</span>
                           <span><b style={{ color: 'var(--color-text-primary)'}}>Impact:</b> {JSON.stringify(r.estimated_impact || {}).replace(/[{}"']/g, '')}</span>
                        </div>
                      </div>
                      <button className="btn btn-ghost" style={{ color: 'var(--color-status-ok)', borderColor: 'rgba(63,185,80,0.3)', padding: '6px 12px' }} onClick={() => handleApprove(r.id)}>
                        <CheckCircle size={14} style={{ marginRight: 6}} /> Approve
                      </button>
                      <button className="btn btn-ghost" style={{ color: 'var(--color-status-error)', borderColor: 'rgba(248,81,73,0.3)', padding: '6px 12px' }} onClick={() => handleReject(r.id)}>
                        <XCircle size={14} style={{ marginRight: 6}} /> Reject
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {tab === 'autonomous' && (
          <div>
            {autonomousList.length === 0 ? (
               <div style={{ padding: 40, textAlign: 'center', color: 'var(--color-text-muted)' }}>No autonomous actions taken yet.</div>
            ) : (
              <div style={{ padding: '8px 12px' }}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                  {autonomousList.map(r => (
                    <div key={r.id} style={{
                      display: 'flex', alignItems: 'flex-start', gap: 12, padding: '12px 14px',
                      background: 'rgba(63,185,80,0.03)', borderRadius: 4,
                      border: '1px solid rgba(63,185,80,0.2)',
                    }}>
                      <div style={{ marginTop: 2, color: 'var(--color-status-ok)' }}>
                        <Zap size={16} />
                      </div>
                      <div style={{ flex: 1 }}>
                        <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--color-text-primary)' }}>{r.title}</div>
                        <div style={{ fontSize: 12, color: 'var(--color-text-muted)', marginTop: 4 }}>
                          {r.rationale}
                        </div>
                        <div style={{ display: 'flex', gap: 16, marginTop: 8, fontSize: 11, color: 'var(--color-text-secondary)' }}>
                           <span><b style={{ color: 'var(--color-text-primary)'}}>Auto-Executed at:</b> {new Date(r.created_at).toLocaleTimeString()}</span>
                           <span><b style={{ color: 'var(--color-text-primary)'}}>Type:</b> {r.type}</span>
                           <span><b style={{ color: 'var(--color-text-primary)'}}>Confidence:</b> {Math.round(r.confidence_score * 100)}%</span>
                           <span><b style={{ color: 'var(--color-text-primary)'}}>Impact:</b> {JSON.stringify(r.estimated_impact || {}).replace(/[{}"']/g, '')}</span>
                        </div>
                      </div>
                      <div>
                        <SeverityBadge label="Auto Approved" severity="ok" />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  )
}
