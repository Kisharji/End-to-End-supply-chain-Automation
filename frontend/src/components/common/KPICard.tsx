import { TrendingUp, TrendingDown, Minus } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'

interface KPICardProps {
  label: string
  value: number
  format: 'number' | 'currency' | 'percentage'
  change?: number
  changeType?: 'increase' | 'decrease' | 'neutral'
  icon: LucideIcon
  color: string
}

function formatValue(value: number, format: string): string {
  if (format === 'currency') {
    if (value >= 1_00_00_000) return `₹${(value / 1_00_00_000).toFixed(2)} Cr`
    if (value >= 1_00_000) return `₹${(value / 1_00_000).toFixed(1)} L`
    return `₹${value.toLocaleString('en-IN')}`
  }
  if (format === 'percentage') return `${value.toFixed(1)}%`
  if (value >= 1_000_000) return `${(value / 1_000_000).toFixed(1)}M`
  if (value >= 1_000) return `${(value / 1_000).toFixed(1)}K`
  return value.toLocaleString('en-IN')
}

export function KPICard({ label, value, format, change = 0, changeType = 'neutral', icon: Icon, color }: KPICardProps) {
  const ChangeIcon = changeType === 'increase' ? TrendingUp : changeType === 'decrease' ? TrendingDown : Minus
  const changeColor = changeType === 'increase'
    ? 'var(--color-status-ok)'
    : changeType === 'decrease'
      ? 'var(--color-status-error)'
      : 'var(--color-text-muted)'

  return (
    <div className="stat-tile">
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <p className="stat-label truncate">{label}</p>
          <p className="stat-value mt-1.5">{formatValue(value, format)}</p>
          {change !== 0 && (
            <div className="flex items-center gap-1 mt-2" style={{ color: changeColor }}>
              <ChangeIcon size={12} aria-hidden="true" />
              <span className="text-xs font-medium tabular-nums">{Math.abs(change)}%</span>
              <span className="text-xs" style={{ color: 'var(--color-text-muted)' }}>vs last period</span>
            </div>
          )}
        </div>
        <div
          className="w-9 h-9 rounded-md flex items-center justify-center shrink-0"
          style={{ background: 'var(--color-bg-secondary)', border: '1px solid var(--color-border-subtle)' }}
        >
          <Icon size={16} aria-hidden="true" style={{ color }} />
        </div>
      </div>
    </div>
  )
}
