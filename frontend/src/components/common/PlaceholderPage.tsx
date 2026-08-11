import { useNavigate } from 'react-router'
import { Construction, ArrowLeft } from 'lucide-react'

interface PlaceholderPageProps {
  title: string
  description: string
  milestone?: number
}

export default function PlaceholderPage({ title, description, milestone = 0 }: PlaceholderPageProps) {
  const navigate = useNavigate()

  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        minHeight: 480,
      }}
    >
      <div style={{ maxWidth: 480, textAlign: 'center' }}>
        <div
          style={{
            width: 40,
            height: 40,
            margin: '0 auto 16px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            background: 'var(--color-bg-secondary)',
            border: '1px solid var(--color-border-default)',
            borderRadius: 6,
          }}
        >
          <Construction size={20} style={{ color: 'var(--color-text-muted)' }} />
        </div>

        <h2 style={{ fontSize: 15, fontWeight: 600, color: 'var(--color-text-primary)', marginBottom: 8 }}>
          {title}
        </h2>
        <p style={{ fontSize: 12, color: 'var(--color-text-muted)', lineHeight: 1.6, marginBottom: 16 }}>
          {description}
        </p>

        {milestone > 0 && (
          <span className="badge badge-neutral" style={{ fontSize: 11 }}>
            Milestone {milestone} · Planned
          </span>
        )}

        <div style={{ marginTop: 20 }}>
          <button
            className="btn btn-ghost"
            onClick={() => navigate('/dashboard')}
            style={{ fontSize: 12 }}
          >
            <ArrowLeft size={13} />
            Back to Dashboard
          </button>
        </div>
      </div>
    </div>
  )
}
