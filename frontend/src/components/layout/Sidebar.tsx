import { NavLink, useLocation } from 'react-router'
import {
  LayoutDashboard, Package, Network, Radio, Brain, Zap,
  MessageSquare, FlaskConical, BarChart3, Settings,
  Activity, Shield,
} from 'lucide-react'
import { cn } from '@/lib/utils'

interface NavItem {
  label: string
  path: string
  icon: React.ElementType
  badge?: string
}

interface NavSection {
  title: string
  items: NavItem[]
}

const NAV: NavSection[] = [
  {
    title: 'Overview',
    items: [
      { label: 'Dashboard', path: '/dashboard', icon: LayoutDashboard },
    ],
  },
  {
    title: 'Operations',
    items: [
      { label: 'Digital Twin', path: '/digital-twin', icon: Network },
      { label: 'Inventory', path: '/inventory', icon: Package },
      { label: 'RFID / IoT', path: '/rfid', icon: Radio },
    ],
  },
  {
    title: 'Intelligence',
    items: [
      { label: 'AI Agents', path: '/ai-agents', icon: Brain, badge: 'LIVE' },
      { label: 'Optimization', path: '/optimization', icon: Zap },
      { label: 'RAG Assistant', path: '/rag-assistant', icon: MessageSquare },
    ],
  },
  {
    title: 'Simulation',
    items: [
      { label: 'Scenarios', path: '/scenarios', icon: FlaskConical },
    ],
  },
  {
    title: 'Analytics',
    items: [
      { label: 'Reports', path: '/reports', icon: BarChart3 },
      { label: 'Audit Log', path: '/audit', icon: Shield },
    ],
  },
]

export function Sidebar() {
  const location = useLocation()

  return (
    <aside
      className="fixed left-0 top-0 bottom-0 z-40 flex flex-col"
      style={{
        width: 280, /* Increased width */
        background: 'var(--color-bg-canvas)',
        borderRight: '1px solid var(--color-border-default)',
      }}
    >
      {/* Logo / Wordmark */}
      <div
        className="flex items-center gap-4 px-6"
        style={{
          height: 72, /* Increased height */
          borderBottom: '1px solid var(--color-border-subtle)',
          flexShrink: 0,
        }}
      >
        <div
          className="flex items-center justify-center shadow-md"
          style={{ 
            width: 32, 
            height: 32, 
            background: 'var(--color-accent-primary)', 
            borderRadius: '10px' 
          }}
        >
          <Activity size={20} color="#ffffff" strokeWidth={2.5} />
        </div>
        <div>
          <span style={{ fontSize: 18, fontWeight: 700, color: 'var(--color-text-primary)', letterSpacing: '-0.02em' }}>
            ShopSphere
          </span>
          <span style={{ fontSize: 12, color: 'var(--color-text-muted)', display: 'block', lineHeight: 1.2, fontWeight: 500 }}>
            Control Tower
          </span>
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 overflow-y-auto py-6" style={{ paddingLeft: 'var(--space-4)', paddingRight: 'var(--space-4)' }}>
        {NAV.map((section) => (
          <div key={section.title} style={{ marginBottom: 'var(--space-6)' }}>
            <div
              style={{
                padding: '0 var(--space-4)',
                marginBottom: 'var(--space-2)',
                fontSize: 12,
                fontWeight: 600,
                letterSpacing: '0.04em',
                color: 'var(--color-text-disabled)',
              }}
            >
              {section.title}
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
              {section.items.map((item) => {
                const isActive = location.pathname === item.path
                return (
                  <NavLink key={item.path} to={item.path}>
                    <div
                      className="group flex items-center gap-4 rounded-lg transition-all duration-200"
                      style={{
                        padding: '10px 16px',
                        fontSize: 15, /* Increased font size */
                        fontWeight: isActive ? 600 : 500,
                        color: isActive ? 'var(--color-text-primary)' : 'var(--color-text-secondary)',
                        background: isActive ? 'var(--color-bg-primary)' : 'transparent',
                        border: isActive ? '1px solid var(--color-border-default)' : '1px solid transparent',
                        boxShadow: isActive ? '0 1px 2px rgba(0,0,0,0.2)' : 'none',
                      }}
                      onMouseEnter={(e) => {
                        if (!isActive) {
                          (e.currentTarget as HTMLElement).style.background = 'var(--color-bg-hover)';
                        }
                      }}
                      onMouseLeave={(e) => {
                        if (!isActive) {
                          (e.currentTarget as HTMLElement).style.background = 'transparent';
                        }
                      }}
                    >
                      <item.icon 
                        size={20} /* Increased icon size */
                        strokeWidth={isActive ? 2.5 : 2} 
                        style={{ 
                          flexShrink: 0, 
                          color: isActive ? 'var(--color-accent-primary)' : 'var(--color-text-muted)',
                          transition: 'color 0.2s ease'
                        }} 
                      />
                      <span className="flex-1 tracking-tight">{item.label}</span>
                      {item.badge && (
                        <span
                          className="badge"
                          style={{
                            background: isActive ? 'var(--color-accent-primary)' : 'var(--color-bg-tertiary)',
                            color: '#fff',
                            fontSize: 10,
                            padding: '2px 8px',
                            fontWeight: 700,
                            letterSpacing: '0.05em'
                          }}
                        >
                          {item.badge}
                        </span>
                      )}
                    </div>
                  </NavLink>
                )
              })}
            </div>
          </div>
        ))}
      </nav>

      {/* Settings link at bottom */}
      <div style={{ borderTop: '1px solid var(--color-border-subtle)', flexShrink: 0, padding: '16px' }}>
        <NavLink to="/settings">
          <div
            className="flex items-center gap-4 rounded-lg transition-all duration-200"
            style={{ 
              padding: '10px 16px',
              fontSize: 15, 
              color: 'var(--color-text-secondary)', 
              fontWeight: 500 
            }}
            onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.background = 'var(--color-bg-hover)' }}
            onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.background = 'transparent' }}
          >
            <Settings size={20} strokeWidth={2} style={{ color: 'var(--color-text-muted)' }} />
            <span className="tracking-tight">Settings</span>
          </div>
        </NavLink>
      </div>
    </aside>
  )
}
