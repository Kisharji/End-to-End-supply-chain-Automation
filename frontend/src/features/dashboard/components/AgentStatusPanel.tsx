import { useEffect, useState } from 'react'
import { Panel, StatusDot, SeverityBadge } from '@/components/common/Panel'
import { Zap, Play } from 'lucide-react'
import api from '@/lib/api'

export function AgentStatusPanel() {
  const [agents, setAgents] = useState<any[]>([])
  const [recs, setRecs] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [running, setRunning] = useState(false)

  const handleRunAgents = async () => {
    setRunning(true)
    try {
      await api.post('/agents/run')
      await fetchData()
    } catch (err) {
      console.error("Failed to run agents", err)
    } finally {
      setRunning(false)
    }
  }

  const fetchData = async () => {
    try {
      const [agentRes, recRes] = await Promise.all([
        api.get('/agents/status'),
        api.get('/agents/recommendations?limit=3')
      ])
      setAgents(agentRes.data.agents)
      setRecs(recRes.data.recommendations)
    } catch (err) {
      console.error("Failed to load agent statuses", err)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchData()
    // Poll every 5s to show live activity feeds
    const interval = setInterval(fetchData, 5000)
    return () => clearInterval(interval)
  }, [])

  if (loading && agents.length === 0) {
    return (
      <Panel title="AI Agent Health" subtitle="Syncing statuses...">
        <div style={{ fontSize: 11, color: 'var(--color-text-muted)', padding: '10px 0' }}>
          Loading agent states…
        </div>
      </Panel>
    )
  }

  const active = agents.filter((a) => a.status === 'ok').length
  const warnings = agents.filter((a) => a.status === 'warning').length

  const panelAction = (
    <button 
      onClick={handleRunAgents} 
      disabled={running}
      style={{ 
        display: 'flex', alignItems: 'center', gap: 4, 
        padding: '2px 6px', fontSize: 10, background: 'var(--color-bg-tertiary)', 
        border: '1px solid var(--color-border-subtle)', borderRadius: 4, color: 'var(--color-text-primary)',
        cursor: running ? 'not-allowed' : 'pointer', opacity: running ? 0.7 : 1 
      }}
    >
      <Play size={10} />
      {running ? 'Running...' : 'Run Analysis'}
    </button>
  )

  return (
    <Panel
      title="AI Agent Health Monitor"
      subtitle={`${active} online · ${warnings} attention`}
      actions={panelAction}
    >
      <div style={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
        {agents.map((agent) => (
          <div
            key={agent.name}
            style={{
              display: 'grid',
              gridTemplateColumns: '10px 1fr 40px',
              alignItems: 'center',
              gap: 8,
              padding: '5px 0',
              borderBottom: '1px solid var(--color-border-subtle)',
            }}
          >
            <StatusDot status={agent.status} pulse={agent.status === 'ok'} />
            <div>
              <div style={{ fontSize: 11, fontFamily: 'var(--font-mono)', color: 'var(--color-text-primary)' }}>
                {agent.label || agent.name}
              </div>
              <div style={{ fontSize: 10, color: 'var(--color-text-muted)', marginTop: 1 }}>
                {agent.last_run}
              </div>
            </div>
            {agent.status !== 'ok' && (
              <SeverityBadge label={agent.status} severity={agent.status === 'warning' ? 'warning' : 'critical'} />
            )}
          </div>
        ))}
      </div>

      {recs.length > 0 && (
        <div style={{ marginTop: 12, paddingTop: 10, borderTop: '1px solid var(--color-border-subtle)' }}>
          <div style={{ fontSize: 10, fontWeight: 600, color: 'var(--color-text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 8, display: 'flex', alignItems: 'center', gap: 4 }}>
            <Zap size={10} color="var(--color-accent-blue)" /> Recent Actions
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            {recs.map(rec => (
              <div key={rec.id} style={{ padding: '6px 8px', background: 'var(--color-bg-secondary)', borderRadius: 4, border: '1px solid var(--color-border-subtle)' }}>
                <div style={{ fontSize: 11, fontWeight: 500, color: 'var(--color-text-primary)', display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{rec.title}</span>
                </div>
                <div style={{ fontSize: 10, color: 'var(--color-text-muted)', marginTop: 2, display: 'flex', justifyContent: 'space-between' }}>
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
