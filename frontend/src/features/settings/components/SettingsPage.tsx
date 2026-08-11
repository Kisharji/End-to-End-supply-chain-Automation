import { Panel, StatusDot, SeverityBadge } from '@/components/common/Panel'
import { DataTable } from '@/components/common/DataTable'
import type { Column } from '@/components/common/DataTable'

interface ConfigRow {
  key: string
  value: string
  status: 'ok' | 'warning' | 'error' | 'unknown'
  note: string
}

const CONFIG: ConfigRow[] = [
  { key: 'APP_ENV', value: 'development', status: 'warning', note: 'Switch to production before go-live' },
  { key: 'DATABASE_URL', value: 'sqlite+aiosqlite://./shopsphere.db', status: 'ok', note: 'Dev SQLite — use PostgreSQL in prod' },
  { key: 'SECRET_KEY', value: '••••••••••••••••••••', status: 'ok', note: 'Set via .env file' },
  { key: 'LLM_PROVIDER', value: 'openai', status: 'warning', note: 'OPENAI_API_KEY not configured' },
  { key: 'VECTOR_DB_PATH', value: './data/vector_db', status: 'unknown', note: 'RAG not initialized' },
  { key: 'CORS_ORIGINS', value: '["http://localhost:5173"]', status: 'ok', note: 'Dev origins only' },
]

const COLS: Column<ConfigRow>[] = [
  {
    key: 'status',
    header: '',
    width: 28,
    render: (r) => <StatusDot status={r.status} />,
  },
  {
    key: 'key',
    header: 'Variable',
    width: 220,
    render: (r) => <span style={{ fontFamily: 'var(--font-mono)', fontSize: 12, color: 'var(--color-text-primary)' }}>{r.key}</span>,
  },
  {
    key: 'value',
    header: 'Value',
    render: (r) => <span style={{ fontFamily: 'var(--font-mono)', fontSize: 11, color: 'var(--color-text-secondary)' }}>{r.value}</span>,
  },
  {
    key: 'note',
    header: 'Note',
    render: (r) => <span style={{ fontSize: 11, color: 'var(--color-text-muted)' }}>{r.note}</span>,
  },
]

export default function SettingsPage() {
  return (
    <div style={{ maxWidth: 860, display: 'flex', flexDirection: 'column', gap: 12 }}>
      <div>
        <h1 style={{ fontSize: 14, fontWeight: 600, color: 'var(--color-text-primary)' }}>Settings</h1>
        <p style={{ fontSize: 12, color: 'var(--color-text-muted)', marginTop: 2 }}>
          System configuration and environment status
        </p>
      </div>

      {/* System info */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 8 }}>
        {[
          { label: 'Version', value: '1.0.0' },
          { label: 'Environment', value: 'Development', color: 'var(--color-status-warning)' },
          { label: 'Frontend', value: 'React 19 + Vite 6' },
          { label: 'Backend', value: 'FastAPI + Python 3.14' },
        ].map((item) => (
          <div key={item.label} className="stat-tile">
            <div className="stat-label">{item.label}</div>
            <div style={{ fontSize: 13, fontWeight: 600, color: item.color ?? 'var(--color-text-primary)', marginTop: 2 }}>
              {item.value}
            </div>
          </div>
        ))}
      </div>

      {/* Config table */}
      <Panel title="Environment Configuration" noPad>
        <DataTable columns={COLS} rows={CONFIG} keyField="key" stickyHeader />
      </Panel>

      {/* Stack info */}
      <Panel title="Technology Stack">
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, fontSize: 12 }}>
          {[
            { category: 'Frontend', items: ['React 19 + TypeScript 5.8', 'Vite 6 + Tailwind CSS v4', 'ECharts 5 (data viz)', 'Leaflet + react-leaflet', 'Zustand + TanStack Query'] },
            { category: 'Backend', items: ['FastAPI 0.137 + Python 3.14', 'SQLAlchemy 2.0 (async)', 'Pydantic v2 + Alembic', 'PyJWT + argon2-cffi', 'structlog + uvicorn'] },
            { category: 'Intelligence (Planned)', items: ['OpenAI / Gemini / Anthropic LLM', 'LangChain RAG pipeline', 'Google OR-Tools optimizer', 'Scikit-learn forecasting', 'ChromaDB vector store'] },
            { category: 'Infrastructure', items: ['Docker + Docker Compose', 'Nginx reverse proxy', 'PostgreSQL 16 (prod)', 'SQLite (dev)', 'WebSocket real-time push'] },
          ].map((s) => (
            <div key={s.category}>
              <div style={{ fontSize: 11, fontWeight: 600, color: 'var(--color-text-muted)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 6 }}>
                {s.category}
              </div>
              <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: 3 }}>
                {s.items.map((item) => (
                  <li key={item} style={{ fontSize: 12, color: 'var(--color-text-secondary)', display: 'flex', alignItems: 'center', gap: 6 }}>
                    <span style={{ width: 4, height: 4, borderRadius: '50%', background: 'var(--color-border-strong)', flexShrink: 0, display: 'inline-block' }} />
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </Panel>
    </div>
  )
}
