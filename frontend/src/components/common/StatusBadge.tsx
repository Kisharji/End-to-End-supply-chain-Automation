import { cn } from '@/lib/utils'

type Variant = 'success' | 'warning' | 'danger' | 'info' | 'neutral' | 'active'

const STYLES: Record<Variant, string> = {
  success: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20',
  warning: 'bg-amber-500/10 text-amber-400 border-amber-500/20',
  danger: 'bg-red-500/10 text-red-400 border-red-500/20',
  info: 'bg-blue-500/10 text-blue-400 border-blue-500/20',
  neutral: 'bg-gray-500/10 text-gray-400 border-gray-500/20',
  active: 'bg-cyan-500/10 text-cyan-400 border-cyan-500/20',
}

interface StatusBadgeProps {
  label: string
  variant?: Variant
  dot?: boolean
  className?: string
}

export function StatusBadge({ label, variant = 'neutral', dot = false, className }: StatusBadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[10px] font-semibold uppercase tracking-wider border',
        STYLES[variant],
        className,
      )}
    >
      {dot && <span className={`status-dot status-dot-${variant === 'active' ? 'active' : variant === 'success' ? 'success' : variant === 'danger' ? 'danger' : variant === 'warning' ? 'warning' : 'info'}`} />}
      {label}
    </span>
  )
}
