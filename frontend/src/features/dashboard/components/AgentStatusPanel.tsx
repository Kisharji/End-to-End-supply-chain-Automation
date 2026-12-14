import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router'
import { Panel, StatusDot, SeverityBadge } from '@/components/common/Panel'
import { Zap, Play } from 'lucide-react'
import api from '@/lib/api'

export function AgentStatusPanel() {
  const navigate = useNavigate()
  const [agents, setAgents] = useState<any[]>([])
  const [recs, setRecs] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [running, setRunning] = useState(false)

  const fetchData = async () => {
    try {
      const [agentRes, recRes] = await Promise.all([
        api.get('/agents/status'),
        api.get('/agents/recommendations?limit=3'),
      ])
      setAgents(agentRes.data.agents || [])
      setRecs(recRes.data.recommendations || [])
    } catch (err) {
      console.error('Failed to load agent statuses', err)
    } finally {
      setLoading(false)
    }
  }

  const handleRunAgents = async () => {
    setRunning(true)
    try {
      await api.post('/agents/run')
      await fetchData()
    } catch (err) {
      console.error('Failed to run agents', err)
    } finally {
      setRunning(false)
    }
  }

  useEffect(() => {
    fetchData()
    const interval = setInterval(fetchData, 5000)
    return () => clearInterval(interval)
  }, [])

  if (loading && agents.length === 0) {
    return (
      <Panel title="AI Agent Health" subtitle="Syncing statuses...">
        <div style={{ fontSize: 12, color: 'var(--color-text-muted)', padding: '12px 0' }}>
          Loading agent states…
        </div>
      </Panel>
    )
  }

  const active = agents.filter((a) => a.status === 'ok').length
  const warnings = agents.filter((a) => a.status === 'warning').length

  return (
    <Panel
      title="AI Agent Health Monitor"
      subtitle={`${active} online · ${warnings} attention`}
      actions={
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={handleRunAgents}
            disabled={running}
            className="btn btn-default"
            style={{ fontSize: 11, padding: '3px 8px', minHeight: 26 }}
          >
            <Play size={11} aria-hidden="true" />
            {running ? 'Running…' : 'Run Analysis'}
          </button>
          <button
            type="button"
            onClick={() => navigate('/ai-agents')}
            className="btn btn-ghost"
            style={{ fontSize: 11, padding: '3px 8px', minHeight: 26 }}
          >
            Console →
          </button>
        </div>
      }
    >
      <div className="flex flex-col">
        {agents.map((agent) => (
          <div
            key={agent.name}
            className="flex items-center justify-between gap-2 py-2"
            style={{ borderBottom: '1px solid var(--color-border-subtle)' }}
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <StatusDot status={agent.status} pulse={agent.status === 'ok'} />
              <div className="min-w-0">
                <div className="truncate" style={{ fontSize: 12, fontFamily: 'var(--font-mono)', color: 'var(--color-text-primary)' }}>
                  {agent.label || agent.name}
                </div>
                <div style={{ fontSize: 10, color: 'var(--color-text-muted)' }}>
                  {agent.last_run}
                </div>
              </div>
            </div>
            {agent.status !== 'ok' && (
              <SeverityBadge label={agent.status} severity={agent.status === 'warning' ? 'warning' : 'critical'} />
            )}
          </div>
        ))}
      </div>

      {recs.length > 0 && (
        <div className="mt-3 pt-3" style={{ borderTop: '1px solid var(--color-border-subtle)' }}>
          <div className="flex items-center gap-1.5 mb-2" style={{ fontSize: 10, fontWeight: 600, color: 'var(--color-text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
            <Zap size={11} aria-hidden="true" style={{ color: 'var(--color-accent-blue)' }} /> Recent Actions
          </div>
          <div className="flex flex-col gap-1.5">
            {recs.map((rec) => (
              <div
                key={rec.id}
                className="rounded px-2.5 py-2"
                style={{ background: 'var(--color-bg-secondary)', border: '1px solid var(--color-border-subtle)' }}
              >
                <div className="truncate" style={{ fontSize: 12, fontWeight: 500, color: 'var(--color-text-primary)' }}>
                  {rec.title}
                </div>
                <div className="flex items-center justify-between gap-2 mt-1" style={{ fontSize: 10, color: 'var(--color-text-muted)' }}>
                  <span style={{ textTransform: 'uppercase' }}>{rec.type.replace('_', ' ')}</span>
                  <SeverityBadge label={rec.status} severity={rec.status === 'pending' ? 'warning' : rec.status === 'approved' ? 'ok' : 'neutral'} />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </Panel>
  )
}
