import { useEffect, useState } from 'react'
import { Panel, StatusDot, StatTile } from '@/components/common/Panel'
import { DataTable } from '@/components/common/DataTable'
import type { Column } from '@/components/common/DataTable'
import { useTheme } from '@/hooks/useTheme'
import api from '@/lib/api'

interface ConfigRow {
  key: string
  value: string
  status: 'ok' | 'warning' | 'error' | 'info' | 'unknown'
  note: string
}

interface HealthResponse {
  status: string
  version: string
  environment: string
  database: string
  uptime_seconds: number
}

const COLS: Column<ConfigRow>[] = [
  {
    key: 'status',
    header: '',
    width: 32,
    render: (r) => <StatusDot status={r.status} />,
  },
  {
    key: 'key',
    header: 'Setting',
    width: 200,
    render: (r) => <span style={{ fontFamily: 'var(--font-mono)', fontSize: 12, color: 'var(--color-text-primary)' }}>{r.key}</span>,
  },
  {
    key: 'value',
    header: 'Value',
    render: (r) => <span style={{ fontFamily: 'var(--font-mono)', fontSize: 12, color: 'var(--color-text-secondary)' }}>{r.value}</span>,
  },
  {
    key: 'note',
    header: 'Note',
    render: (r) => <span style={{ fontSize: 12, color: 'var(--color-text-muted)' }}>{r.note}</span>,
  },
]

export default function SettingsPage() {
  const { theme, toggleTheme } = useTheme()
  const [health, setHealth] = useState<HealthResponse | null>(null)

  useEffect(() => {
    api
      .get<HealthResponse>('/health')
      .then((res) => setHealth(res.data))
      .catch(() => setHealth(null))
  }, [])

  const configRows: ConfigRow[] = [
    {
      key: 'APP_ENV',
      value: health?.environment ?? 'development',
      status: health?.environment === 'production' ? 'ok' : 'warning',
      note: health?.environment === 'production' ? 'Production runtime active' : 'Switch to production before go-live',
    },
    {
      key: 'DATABASE',
      value: health?.database ?? 'unknown',
      status: health?.database === 'connected' ? 'ok' : 'error',
      note: 'SQLAlchemy async session pool',
    },
    {
      key: 'SECRET_KEY',
      value: '••••••••••••',
      status: 'ok',
      note: 'Configured via backend/.env',
    },
    {
      key: 'LLM_GATEWAY',
      value: 'OpenAI-compatible client',
      status: 'info',
      note: 'Supports OpenAI, Gemini, Groq, OpenRouter in backend/.env',
    },
    {
      key: 'RAG_SOP_INDEX',
      value: './data/sop_embeddings.json',
      status: 'ok',
      note: 'Local JSON cosine-similarity store over backend/data/sops/',
    },
    {
      key: 'UI_THEME',
      value: theme,
      status: 'ok',
      note: 'Toggle between Operations Dark and Daylight Light mode',
    },
  ]

  return (
    <div className="flex flex-col gap-4 max-w-5xl">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 style={{ fontSize: 18, fontWeight: 600, color: 'var(--color-text-primary)', letterSpacing: '-0.01em' }}>
            Settings
          </h1>
          <p style={{ fontSize: 12, color: 'var(--color-text-muted)', marginTop: 2 }}>
            System health, appearance, and runtime configuration
          </p>
        </div>

        <button type="button" className="btn btn-default" onClick={toggleTheme}>
          Theme: {theme === 'dark' ? 'Dark' : 'Light'} (Switch)
        </button>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <StatTile label="Version" value={health?.version ?? '1.0.0'} />
        <StatTile
          label="Backend Health"
          value={health?.status ?? 'Offline'}
          color={health?.status === 'healthy' ? 'var(--color-status-ok)' : 'var(--color-status-warning)'}
        />
        <StatTile label="Frontend" value="React 19 + Vite 6" />
        <StatTile
          label="API Uptime"
          value={health ? `${Math.round(health.uptime_seconds)}s` : '—'}
        />
      </div>

      <Panel title="Runtime Configuration" noPad>
        <DataTable columns={COLS} rows={configRows} keyField="key" stickyHeader />
      </Panel>

      <Panel title="Technology Stack">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 text-xs">
          {[
            {
              category: 'Frontend',
              items: ['React 19 + TypeScript 5.8', 'Vite 6 + Tailwind CSS v4', 'ECharts 5 + React Flow', 'Leaflet + react-leaflet', 'Zustand + TanStack Query'],
            },
            {
              category: 'Backend',
              items: ['FastAPI + async SQLAlchemy 2.0', 'Pydantic v2 + Alembic', 'PyJWT + argon2-cffi', 'structlog + Uvicorn', 'WebSocket real-time updates'],
            },
            {
              category: 'Intelligence & Analytics',
              items: ['AsyncOpenAI multi-provider client', 'SOP RAG cosine-similarity search', 'Heuristic inventory/route/supplier optimizers', 'Moving-average KPI forecasting'],
            },
            {
              category: 'Infrastructure',
              items: ['Docker + Docker Compose', 'SQLite (dev) / PostgreSQL (prod)', 'Background telemetry simulator', 'REST API (/api/v1)'],
            },
          ].map((s) => (
            <div key={s.category}>
              <div
                style={{
                  fontSize: 11,
                  fontWeight: 600,
                  color: 'var(--color-text-muted)',
                  textTransform: 'uppercase',
                  letterSpacing: '0.06em',
                  marginBottom: 8,
                }}
              >
                {s.category}
              </div>
              <ul className="flex flex-col gap-1.5 list-none">
                {s.items.map((item) => (
                  <li key={item} className="flex items-center gap-2" style={{ color: 'var(--color-text-secondary)' }}>
                    <span className="w-1.5 h-1.5 rounded-full shrink-0" style={{ background: 'var(--color-border-strong)' }} />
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
