import { useEffect, useState, useRef } from 'react'
import { motion } from 'framer-motion'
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
  delay?: number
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

export function KPICard({ label, value, format, change = 0, changeType = 'neutral', icon: Icon, color, delay = 0 }: KPICardProps) {
  const [displayValue, setDisplayValue] = useState(0)
  const animationRef = useRef<number>(0)

  useEffect(() => {
    const duration = 300
    const startTime = performance.now()
    const animate = (currentTime: number) => {
      const elapsed = currentTime - startTime
      const progress = Math.min(elapsed / duration, 1)
      const eased = 1 - Math.pow(1 - progress, 3)
      setDisplayValue(Math.round(value * eased * 100) / 100)
      if (progress < 1) animationRef.current = requestAnimationFrame(animate)
    }
    const timeout = setTimeout(() => {
      animationRef.current = requestAnimationFrame(animate)
    }, delay)
    return () => { clearTimeout(timeout); cancelAnimationFrame(animationRef.current!) }
  }, [value, delay])

  const ChangeIcon = changeType === 'increase' ? TrendingUp : changeType === 'decrease' ? TrendingDown : Minus
  const changeColor = changeType === 'increase' ? 'text-emerald-400' : changeType === 'decrease' ? 'text-red-400' : 'text-gray-500'

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: delay / 1000, duration: 0.5 }}
      className="glass-card p-5 relative overflow-hidden group"
    >
      {/* Accent glow */}
      <div
        className="absolute top-0 right-0 w-32 h-32 rounded-full opacity-10 blur-3xl transition-opacity group-hover:opacity-20"
        style={{ background: color }}
      />

      <div className="flex items-start justify-between relative z-10">
        <div>
          <p className="text-xs font-medium uppercase tracking-wider text-gray-500 mb-2">{label}</p>
          <p className="text-2xl font-bold text-white">{formatValue(displayValue, format)}</p>
          {change !== 0 && (
            <div className={`flex items-center gap-1 mt-2 ${changeColor}`}>
              <ChangeIcon size={12} />
              <span className="text-xs font-medium">{Math.abs(change)}%</span>
              <span className="text-xs text-gray-500">vs last period</span>
            </div>
          )}
        </div>
        <div
          className="w-10 h-10 rounded-xl flex items-center justify-center"
          style={{ background: `${color}20` }}
        >
          <Icon size={18} style={{ color }} />
        </div>
      </div>
    </motion.div>
  )
}
