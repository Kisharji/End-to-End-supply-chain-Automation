export interface DashboardSummary {
  total_warehouses: number
  total_products: number
  total_orders: number
  total_customers: number
  total_inventory_items: number
  total_active_alerts: number
  total_shipments_in_transit: number
  total_vehicles: number
  total_suppliers: number
  total_routes: number
  fill_rate: number
  on_time_delivery_rate: number
  revenue_today: number
  recent_alerts: Alert[]
  inventory_health: Record<string, { on_hand: number; reserved: number; safety_stock: number }>
  order_status_distribution: Record<string, number>
  rfid_heatmap_data?: RfidHeatmapItem[]
}

export interface RfidHeatmapItem {
  sku: string
  name: string
  reserved: number
  safety: number
  total: number
  enter?: number
  exit?: number
  is_simulation?: boolean
}

export interface Alert {
  id: string
  alert_type: string
  severity: 'critical' | 'high' | 'medium' | 'low' | 'info'
  title: string
  message: string
  source_agent: string
  created_at: string
  status: string
}

export interface KPIData {
  label: string
  value: number | string
  change: number
  changeType: 'increase' | 'decrease' | 'neutral'
  format: 'number' | 'currency' | 'percentage'
  color: string
}
