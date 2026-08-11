import {
  LayoutDashboard, Package, Network, Radio, Brain, Zap,
  MessageSquare, FlaskConical, BarChart3, Settings,
} from 'lucide-react'
import type { LucideIcon } from 'lucide-react'

export const APP_NAME = 'ShopSphere Control Tower'
export const APP_TAGLINE = 'AI-Powered Digital Twin Control Tower'

export interface NavItem {
  label: string
  path: string
  icon: LucideIcon
  group: string
}

export const NAV_GROUPS = ['OVERVIEW', 'OPERATIONS', 'INTELLIGENCE', 'SIMULATION', 'ANALYTICS', 'SYSTEM'] as const

export const NAV_ITEMS: NavItem[] = [
  { label: 'Dashboard', path: '/dashboard', icon: LayoutDashboard, group: 'OVERVIEW' },
  { label: 'Inventory', path: '/inventory', icon: Package, group: 'OPERATIONS' },
  { label: 'Digital Twin', path: '/digital-twin', icon: Network, group: 'OPERATIONS' },
  { label: 'RFID Monitoring', path: '/rfid', icon: Radio, group: 'OPERATIONS' },
  { label: 'AI Agents', path: '/ai-agents', icon: Brain, group: 'INTELLIGENCE' },
  { label: 'Optimization', path: '/optimization', icon: Zap, group: 'INTELLIGENCE' },
  { label: 'RAG Assistant', path: '/rag-assistant', icon: MessageSquare, group: 'INTELLIGENCE' },
  { label: 'Scenarios', path: '/scenarios', icon: FlaskConical, group: 'SIMULATION' },
  { label: 'Reports', path: '/reports', icon: BarChart3, group: 'ANALYTICS' },
  { label: 'Settings', path: '/settings', icon: Settings, group: 'SYSTEM' },
]
