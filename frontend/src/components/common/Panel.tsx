import type { ReactNode } from 'react'
import { TrendingUp, TrendingDown } from 'lucide-react'

interface PanelProps {
  title?: string
  subtitle?: string
  children: ReactNode
  className?: string
  actions?: ReactNode
  noPad?: boolean
  style?: React.CSSProperties
}

export function Panel({ title, subtitle, children, actions, noPad, style, className }: PanelProps) {
  return (
    <section className={`panel flex flex-col ${className ?? ''}`} style={style}>
      {(title || actions || subtitle) && (
        <div className="panel-header">
          <div className="flex flex-col min-w-0" style={{ gap: 2 }}>
            {title && <h2 className="panel-title truncate">{title}</h2>}
            {subtitle && (
              <p className="truncate" style={{ fontSize: 11, color: 'var(--color-text-muted)', fontWeight: 400 }}>
                {subtitle}
              </p>
            )}
          </div>
          {actions && <div className="flex items-center gap-2 shrink-0">{actions}</div>}
        </div>
      )}
      <div className="flex flex-col" style={noPad ? undefined : { padding: 'var(--space-4)' }}>
        {children}
      </div>
    </section>
  )
}

interface StatTileProps {
  label: string
  value: string | number
  delta?: { value: number; label?: string }
  subtext?: string
  color?: string
  unit?: string
  icon?: React.ElementType
}

export function StatTile({ label, value, delta, subtext, color, unit, icon: Icon }: StatTileProps) {
  const deltaPositive = delta && delta.value >= 0

  return (
    <div className="stat-tile">
      <div className="flex items-center justify-between gap-2">
        <span className="stat-label truncate">{label}</span>
        {Icon && <Icon size={15} aria-hidden="true" style={{ color: color || 'var(--color-text-muted)', flexShrink: 0 }} />}
      </div>

      <div className="flex items-baseline gap-1">
        <span className="stat-value" style={color ? { color } : undefined}>
          {value}
        </span>
        {unit && <span style={{ fontSize: 13, fontWeight: 500, color: 'var(--color-text-muted)' }}>{unit}</span>}
      </div>

      {(delta !== undefined || subtext) && (
        <div className="flex items-center justify-between gap-2 mt-auto pt-2" style={{ borderTop: '1px solid var(--color-border-subtle)' }}>
          {delta !== undefined && (
            <span
              className={`badge ${deltaPositive ? 'badge-ok' : 'badge-critical'}`}
              style={{ fontSize: 11 }}
            >
              {deltaPositive ? <TrendingUp size={11} aria-hidden="true" /> : <TrendingDown size={11} aria-hidden="true" />}
              <span>{Math.abs(delta.value)}%</span>
            </span>
          )}

          {(delta?.label || subtext) && (
            <span className="truncate" style={{ fontSize: 11, color: 'var(--color-text-muted)', fontWeight: 500 }}>
              {delta?.label || subtext}
            </span>
          )}
        </div>
      )}
    </div>
  )
}

type Severity = 'critical' | 'high' | 'warning' | 'ok' | 'info' | 'neutral'

interface BadgeProps {
  label: string
  severity?: Severity
  className?: string
}

const BADGE_STYLE: Record<Severity, string> = {
  critical: 'badge-critical',
  high: 'badge-high',
  warning: 'badge-warning',
  ok: 'badge-ok',
  info: 'badge-info',
  neutral: 'badge-neutral',
}

export function SeverityBadge({ label, severity = 'neutral', className }: BadgeProps) {
  return <span className={`badge ${BADGE_STYLE[severity]} ${className ?? ''}`}>{label}</span>
}

interface StatusDotProps {
  status: 'ok' | 'warning' | 'error' | 'critical' | 'info' | 'unknown'
  pulse?: boolean
}

export function StatusDot({ status, pulse }: StatusDotProps) {
  return (
    <span
      aria-hidden="true"
      className={`status-dot dot-${status}${pulse ? ' dot-pulse' : ''}`}
    />
  )
}

interface ProgressBarProps {
  value: number   // 0–100
  color?: string
  height?: number
}

export function ProgressBar({ value, color, height = 5 }: ProgressBarProps) {
  const clamp = Math.max(0, Math.min(100, value))
  const fillColor = color ?? (clamp > 85 ? 'var(--color-status-error)' : clamp > 70 ? 'var(--color-status-warning)' : 'var(--color-status-ok)')

  return (
    <div
      role="progressbar"
      aria-valuenow={Math.round(clamp)}
      aria-valuemin={0}
      aria-valuemax={100}
      style={{
        width: '100%',
        height,
        background: 'var(--color-bg-secondary)',
        borderRadius: 99,
        overflow: 'hidden',
      }}
    >
      <div
        style={{
          height: '100%',
          width: `${clamp}%`,
          background: fillColor,
          borderRadius: 99,
          transition: 'width 300ms ease',
        }}
      />
    </div>
  )
}

interface SkeletonProps {
  width?: number | string
  height?: number | string
  className?: string
}

export function Skeleton({ width = '100%', height = 16, className }: SkeletonProps) {
  return <div className={`skeleton ${className ?? ''}`} style={{ width, height, borderRadius: 4 }} />
}

const SKELETON_WIDTHS = ['88%', '74%', '94%', '68%', '82%', '76%']

export function PanelSkeleton({ rows = 4 }: { rows?: number }) {
  return (
    <div className="panel flex flex-col">
      <div className="panel-header">
        <Skeleton width={140} height={16} />
      </div>
      <div className="flex-1" style={{ padding: 'var(--space-4)', display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
        {Array.from({ length: rows }).map((_, i) => (
          <Skeleton key={i} height={14} width={SKELETON_WIDTHS[i % SKELETON_WIDTHS.length]} />
        ))}
      </div>
    </div>
  )
}
