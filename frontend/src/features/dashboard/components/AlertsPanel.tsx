import { motion } from 'framer-motion'
import { AlertTriangle, AlertCircle, Info, Clock } from 'lucide-react'
import { StatusBadge } from '@/components/common'

const ALERTS = [
  { id: '1', severity: 'critical' as const, title: 'Low Stock — Mumbai', message: 'SKU EL-PHONE-001 below safety stock (23 units)', time: '2 min ago', agent: 'inventory_agent' },
  { id: '2', severity: 'high' as const, title: 'Supplier Delay', message: 'RapidPack shipment delayed by 3 days', time: '15 min ago', agent: 'supplier_agent' },
  { id: '3', severity: 'medium' as const, title: 'Demand Spike — Electronics', message: 'Orders up 340% vs forecast', time: '32 min ago', agent: 'demand_agent' },
  { id: '4', severity: 'high' as const, title: 'Route Congestion — NH48', message: 'Traffic factor 2.8x; 4-hour delay', time: '1 hr ago', agent: 'route_agent' },
  { id: '5', severity: 'low' as const, title: 'Maintenance Due', message: 'Vehicle TN-01-AB-1234 overdue', time: '2 hrs ago', agent: 'transport_agent' },
]

const SEVERITY_CONFIG = {
  critical: { icon: AlertTriangle, color: 'text-red-400', bg: 'bg-red-500/10', variant: 'danger' as const },
  high: { icon: AlertCircle, color: 'text-orange-400', bg: 'bg-orange-500/10', variant: 'warning' as const },
  medium: { icon: Info, color: 'text-yellow-400', bg: 'bg-yellow-500/10', variant: 'warning' as const },
  low: { icon: Info, color: 'text-blue-400', bg: 'bg-blue-500/10', variant: 'info' as const },
}

export function AlertsPanel() {
  return (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: 0.05 }}
      className="glass-card p-5"
    >
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-sm font-semibold text-white">Active Alerts</h3>
        <StatusBadge label={`${ALERTS.length} active`} variant="danger" dot />
      </div>

      <div className="space-y-3 max-h-72 overflow-y-auto pr-1">
        {ALERTS.map((alert, i) => {
          const config = SEVERITY_CONFIG[alert.severity]
          const Icon = config.icon
          return (
            <motion.div
              key={alert.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.05 + i * 0.02 }}
              className={`flex items-start gap-3 p-3 rounded-lg ${config.bg} cursor-pointer hover:brightness-110 transition-all`}
            >
              <Icon size={14} className={`${config.color} flex-shrink-0 mt-0.5`} />
              <div className="flex-1 min-w-0">
                <p className="text-xs font-semibold text-white truncate">{alert.title}</p>
                <p className="text-[10px] text-gray-400 mt-0.5 truncate">{alert.message}</p>
                <div className="flex items-center gap-2 mt-1.5">
                  <span className="text-[9px] text-gray-500 flex items-center gap-1">
                    <Clock size={9} /> {alert.time}
                  </span>
                  <span className="text-[9px] text-gray-600">•</span>
                  <span className="text-[9px] text-cyan-500">{alert.agent}</span>
                </div>
              </div>
              <StatusBadge label={alert.severity} variant={config.variant} />
            </motion.div>
          )
        })}
      </div>
    </motion.div>
  )
}
