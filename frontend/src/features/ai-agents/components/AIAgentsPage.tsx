import { useState, useEffect, useCallback } from 'react'
import { StatusDot, SeverityBadge } from '@/components/common/Panel'
import { CheckCircle, XCircle, RefreshCw, Zap } from 'lucide-react'
import api from '@/lib/api'

interface Agent {
  name: string
  label: string
  status: 'ok' | 'warning' | 'error'
  last_run: string
  actions_today: number
  pending_recommendations: number
  description: string
}

interface Recommendation {
  id: string
  type: string
  title: string
  rationale: string
  confidence_score: number
  estimated_impact: Record<string, unknown>
  status: 'pending' | 'approved' | 'rejected'
  created_at: string
  decided_by?: string
}

function formatImpact(impact: Record<string, unknown> | undefined) {
  if (!impact || Object.keys(impact).length === 0) return '—'
  return Object.entries(impact)
    .map(([k, v]) => `${k.replace(/_/g, ' ')}: ${String(v)}`)
    .join(' · ')
}

export default function AIAgentsPage() {
  const [agents, setAgents] = useState<Agent[]>([])
  const [recs, setRecs] = useState<Recommendation[]>([])
  const [running, setRunning] = useState(false)
  const [tab, setTab] = useState<'agents' | 'pending' | 'autonomous'>('agents')

  const fetchData = useCallback(async () => {
    try {
      const [agentRes, recsRes] = await Promise.all([
        api.get('/agents/status'),
        api.get('/agents/recommendations'),
      ])
      setAgents(agentRes.data.agents || [])
      setRecs(recsRes.data.recommendations || [])
    } catch (err) {
      console.error('Failed to load agent data', err)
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

  const handleReject = async (id: string) => {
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
      await fetchData()
      setTab('pending')
    } catch (err) {
      console.error(err)
    } finally {
      setRunning(false)
    }
  }

  const pendingList = recs.filter((r) => r.status === 'pending')
  const autonomousList = recs.filter((r) => r.status === 'approved' && r.decided_by === 'auto_agent')

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 style={{ fontSize: 18, fontWeight: 600, color: 'var(--color-text-primary)', letterSpacing: '-0.01em' }}>
            AI Agent System
          </h1>
          <p style={{ fontSize: 12, color: 'var(--color-text-muted)', marginTop: 2 }}>
            7 control tower agents · SOP-grounded reasoning · Human-in-the-loop approvals
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          {pendingList.length > 0 && (
            <SeverityBadge label={`${pendingList.length} pending approval`} severity="warning" />
          )}
          <button type="button" className="btn btn-primary" onClick={runAll} disabled={running}>
            <RefreshCw size={14} aria-hidden="true" className={running ? 'animate-spin' : ''} />
            {running ? 'Running Analysis…' : 'Run All Agents'}
          </button>
        </div>
      </div>

      {/* Agent health grid */}
      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3">
        {agents.map((a) => (
          <div key={a.name} className="stat-tile">
            <div className="flex items-center gap-1.5">
              <StatusDot status={a.status} pulse={a.status === 'ok'} />
              <span style={{ fontSize: 10, fontWeight: 600, color: 'var(--color-text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                {a.status}
              </span>
            </div>
            <div className="truncate" style={{ fontSize: 12, fontWeight: 600, fontFamily: 'var(--font-mono)', color: 'var(--color-text-primary)' }}>
              {a.name.replace('_agent', '')}
            </div>
            <div style={{ fontSize: 11, color: 'var(--color-text-muted)' }}>{a.last_run}</div>
            {a.pending_recommendations > 0 && (
              <div className="mt-1">
                <SeverityBadge label={`${a.pending_recommendations} rec`} severity="warning" />
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Tabs panel */}
      <div className="panel" style={{ padding: 0 }}>
        <div className="tab-bar" role="tablist" aria-label="Agent views">
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'agents'}
            className={`tab-item ${tab === 'agents' ? 'active' : ''}`}
            onClick={() => setTab('agents')}
          >
            Agent Roster
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'pending'}
            className={`tab-item ${tab === 'pending' ? 'active' : ''}`}
            onClick={() => setTab('pending')}
          >
            <span>Pending Human Approval</span>
            {pendingList.length > 0 && <span className="badge badge-warning">{pendingList.length}</span>}
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'autonomous'}
            className={`tab-item ${tab === 'autonomous' ? 'active' : ''}`}
            onClick={() => setTab('autonomous')}
          >
            <span>Autonomous Actions</span>
            {autonomousList.length > 0 && <span className="badge badge-ok">{autonomousList.length}</span>}
          </button>
        </div>

        {tab === 'agents' && (
          <div className="data-table-container">
            <table className="data-table">
              <thead>
                <tr>
                  <th style={{ width: 32 }}></th>
                  <th>Agent</th>
                  <th>Description</th>
                  <th style={{ width: 100 }}>Last Run</th>
                  <th style={{ width: 110, textAlign: 'right' }}>Actions Today</th>
                  <th style={{ width: 90 }}>State</th>
                </tr>
              </thead>
              <tbody>
                {agents.map((a) => (
                  <tr key={a.name}>
                    <td><StatusDot status={a.status} pulse={a.status === 'ok'} /></td>
                    <td><span style={{ fontFamily: 'var(--font-mono)', fontSize: 12, fontWeight: 500 }}>{a.name}</span></td>
                    <td style={{ color: 'var(--color-text-secondary)', fontSize: 12 }}>{a.description}</td>
                    <td style={{ fontSize: 12, color: 'var(--color-text-muted)' }}>{a.last_run}</td>
                    <td className="tabular-nums" style={{ textAlign: 'right', fontWeight: 600 }}>{a.actions_today}</td>
                    <td><SeverityBadge label={a.status} severity={a.status === 'ok' ? 'ok' : 'warning'} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {tab === 'pending' && (
          <div className="p-4">
            {pendingList.length === 0 ? (
              <div className="py-10 text-center text-xs" style={{ color: 'var(--color-text-muted)' }}>
                No sensitive actions pending human approval.
              </div>
            ) : (
              <div className="flex flex-col gap-3">
                {pendingList.map((r) => (
                  <div
                    key={r.id}
                    className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-md p-3.5"
                    style={{ background: 'var(--color-bg-secondary)', border: '1px solid var(--color-border-default)' }}
                  >
                    <div className="flex-1 min-w-0">
                      <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--color-text-primary)' }}>{r.title}</div>
                      <div style={{ fontSize: 12, color: 'var(--color-text-secondary)', marginTop: 4, lineHeight: 1.5 }}>
                        {r.rationale}
                      </div>
                      <div className="flex flex-wrap gap-x-4 gap-y-1 mt-2 text-xs" style={{ color: 'var(--color-text-muted)' }}>
                        <span><strong style={{ color: 'var(--color-text-primary)' }}>Type:</strong> {r.type}</span>
                        <span className="tabular-nums"><strong style={{ color: 'var(--color-text-primary)' }}>Confidence:</strong> {Math.round(r.confidence_score * 100)}%</span>
                        <span><strong style={{ color: 'var(--color-text-primary)' }}>Impact:</strong> {formatImpact(r.estimated_impact)}</span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        className="btn btn-default"
                        style={{ color: 'var(--color-status-ok)', borderColor: 'rgba(16, 185, 129, 0.35)' }}
                        onClick={() => handleApprove(r.id)}
                      >
                        <CheckCircle size={14} aria-hidden="true" /> Approve
                      </button>
                      <button
                        type="button"
                        className="btn btn-default"
                        style={{ color: 'var(--color-status-error)', borderColor: 'rgba(239, 68, 68, 0.35)' }}
                        onClick={() => handleReject(r.id)}
                      >
                        <XCircle size={14} aria-hidden="true" /> Reject
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {tab === 'autonomous' && (
          <div className="p-4">
            {autonomousList.length === 0 ? (
              <div className="py-10 text-center text-xs" style={{ color: 'var(--color-text-muted)' }}>
                No autonomous actions taken yet.
              </div>
            ) : (
              <div className="flex flex-col gap-3">
                {autonomousList.map((r) => (
                  <div
                    key={r.id}
                    className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 rounded-md p-3.5"
                    style={{ background: 'var(--color-bg-secondary)', border: '1px solid var(--color-border-subtle)' }}
                  >
                    <div className="flex items-start gap-3 flex-1 min-w-0">
                      <Zap size={16} aria-hidden="true" className="shrink-0 mt-0.5" style={{ color: 'var(--color-status-ok)' }} />
                      <div className="min-w-0">
                        <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--color-text-primary)' }}>{r.title}</div>
                        <div style={{ fontSize: 12, color: 'var(--color-text-secondary)', marginTop: 4, lineHeight: 1.5 }}>
                          {r.rationale}
                        </div>
                        <div className="flex flex-wrap gap-x-4 gap-y-1 mt-2 text-xs" style={{ color: 'var(--color-text-muted)' }}>
                          <span><strong style={{ color: 'var(--color-text-primary)' }}>Auto-Executed:</strong> {new Date(r.created_at).toLocaleTimeString()}</span>
                          <span><strong style={{ color: 'var(--color-text-primary)' }}>Type:</strong> {r.type}</span>
                          <span className="tabular-nums"><strong style={{ color: 'var(--color-text-primary)' }}>Confidence:</strong> {Math.round(r.confidence_score * 100)}%</span>
                          <span><strong style={{ color: 'var(--color-text-primary)' }}>Impact:</strong> {formatImpact(r.estimated_impact)}</span>
                        </div>
                      </div>
                    </div>
                    <SeverityBadge label="Auto Approved" severity="ok" />
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
