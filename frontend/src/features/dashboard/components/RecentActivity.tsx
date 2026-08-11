import { motion } from 'framer-motion'
import { Package, Truck, CheckCircle, AlertTriangle, Clock, ArrowRight } from 'lucide-react'

const ACTIVITIES = [
  { id: '1', type: 'order', icon: Package, color: '#3B82F6', title: 'Order ORD-2024-047832 confirmed', detail: 'Electronics • Mumbai FC', time: '30s ago' },
  { id: '2', type: 'shipment', icon: Truck, color: '#8B5CF6', title: 'Shipment SHP-2024-028741 dispatched', detail: 'Delhi NCR → Lucknow Hub', time: '1 min ago' },
  { id: '3', type: 'delivery', icon: CheckCircle, color: '#10B981', title: 'Delivery completed — Pune', detail: 'ORD-2024-047801 delivered on time', time: '3 min ago' },
  { id: '4', type: 'alert', icon: AlertTriangle, color: '#F59E0B', title: 'RFID anomaly detected — Zone B3', detail: 'Bangalore FC • Signal strength below threshold', time: '5 min ago' },
  { id: '5', type: 'restock', icon: Package, color: '#06B6D4', title: 'Restock triggered — Chennai Hub', detail: 'SKU HM-SOFA-003 auto-reorder initiated', time: '8 min ago' },
  { id: '6', type: 'route', icon: Clock, color: '#6366F1', title: 'Route optimization completed', detail: '12 routes recalculated, est. savings ₹45K', time: '12 min ago' },
]

export function RecentActivity() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.05 }}
      className="glass-card p-5"
    >
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-sm font-semibold text-white">Real-Time Activity Feed</h3>
        <button className="flex items-center gap-1 text-xs text-cyan-400 hover:text-cyan-300 transition-colors">
          View All <ArrowRight size={12} />
        </button>
      </div>

      <div className="space-y-2">
        {ACTIVITIES.map((activity, i) => {
          const Icon = activity.icon
          return (
            <motion.div
              key={activity.id}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.05 + i * 0.02 }}
              className="flex items-center gap-3 px-3 py-2.5 rounded-lg hover:bg-white/[0.03] transition-colors cursor-pointer group"
            >
              <div className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0" style={{ background: `${activity.color}15` }}>
                <Icon size={14} style={{ color: activity.color }} />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-xs font-medium text-gray-200 group-hover:text-white truncate">{activity.title}</p>
                <p className="text-[10px] text-gray-500 truncate">{activity.detail}</p>
              </div>
              <span className="text-[10px] text-gray-600 whitespace-nowrap flex-shrink-0">{activity.time}</span>
            </motion.div>
          )
        })}
      </div>
    </motion.div>
  )
}
