import { NavLink, useLocation } from 'react-router'
import {
  LayoutDashboard, Package, Network, Radio, Brain, Zap,
  MessageSquare, FlaskConical, BarChart3, Settings,
  Activity, Shield, X,
} from 'lucide-react'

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

export const NAV_SECTIONS: NavSection[] = [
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

interface SidebarProps {
  mobileOpen?: boolean
  onClose?: () => void
}

function SidebarContent({ onNavigate }: { onNavigate?: () => void }) {
  const location = useLocation()
  const isSettingsActive = location.pathname === '/settings'

  return (
    <div className="flex flex-col h-full">
      {/* Brand header */}
      <div
        className="flex items-center justify-between gap-3 px-4"
        style={{
          height: 56,
          borderBottom: '1px solid var(--color-border-subtle)',
          flexShrink: 0,
        }}
      >
        <div className="flex items-center gap-2.5 min-w-0">
          <div
            className="flex items-center justify-center shrink-0"
            style={{
              width: 30,
              height: 30,
              background: 'var(--color-accent-primary)',
              borderRadius: 6,
            }}
          >
            <Activity size={16} color="#ffffff" strokeWidth={2.25} aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <div className="truncate" style={{ fontSize: 14, fontWeight: 700, color: 'var(--color-text-primary)', letterSpacing: '-0.01em' }}>
              ShopSphere
            </div>
            <div className="truncate" style={{ fontSize: 11, color: 'var(--color-text-muted)', lineHeight: 1.2 }}>
              Control Tower
            </div>
          </div>
        </div>

        {onNavigate && (
          <button
            type="button"
            onClick={onNavigate}
            aria-label="Close navigation menu"
            className="lg:hidden btn-ghost rounded-md p-1.5"
            style={{ border: '1px solid var(--color-border-subtle)' }}
          >
            <X size={16} aria-hidden="true" />
          </button>
        )}
      </div>

      {/* Navigation */}
      <nav aria-label="Primary navigation" className="flex-1 overflow-y-auto px-3 py-4">
        {NAV_SECTIONS.map((section) => (
          <div key={section.title} className="mb-5 last:mb-0">
            <div
              className="px-2.5 mb-1.5 uppercase"
              style={{
                fontSize: 10,
                fontWeight: 600,
                letterSpacing: '0.07em',
                color: 'var(--color-text-disabled)',
              }}
            >
              {section.title}
            </div>
            <div className="flex flex-col gap-0.5">
              {section.items.map((item) => {
                const isActive = location.pathname === item.path
                return (
                  <NavLink key={item.path} to={item.path} onClick={onNavigate}>
                    <div
                      className="flex items-center gap-2.5 rounded-md px-2.5 py-2 transition-colors duration-150 hover:bg-[var(--color-bg-hover)]"
                      style={{
                        fontSize: 13,
                        fontWeight: isActive ? 600 : 500,
                        color: isActive ? 'var(--color-text-primary)' : 'var(--color-text-secondary)',
                        background: isActive ? 'var(--color-bg-active)' : undefined,
                        borderLeft: isActive ? '2px solid var(--color-accent-primary)' : '2px solid transparent',
                      }}
                    >
                      <item.icon
                        size={16}
                        strokeWidth={isActive ? 2.25 : 1.85}
                        aria-hidden="true"
                        style={{
                          flexShrink: 0,
                          color: isActive ? 'var(--color-accent-blue)' : 'var(--color-text-muted)',
                        }}
                      />
                      <span className="flex-1 truncate">{item.label}</span>
                      {item.badge && (
                        <span
                          className="badge"
                          style={{
                            background: isActive ? 'var(--color-accent-primary)' : 'var(--color-bg-secondary)',
                            color: isActive ? '#ffffff' : 'var(--color-status-ok)',
                            borderColor: isActive ? 'transparent' : 'var(--color-border-default)',
                            fontSize: 9,
                            padding: '1px 6px',
                            letterSpacing: '0.05em',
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

      {/* Settings footer */}
      <div className="p-3 shrink-0" style={{ borderTop: '1px solid var(--color-border-subtle)' }}>
        <NavLink to="/settings" onClick={onNavigate}>
          <div
            className="flex items-center gap-2.5 rounded-md px-2.5 py-2 transition-colors duration-150 hover:bg-[var(--color-bg-hover)]"
            style={{
              fontSize: 13,
              fontWeight: isSettingsActive ? 600 : 500,
              color: isSettingsActive ? 'var(--color-text-primary)' : 'var(--color-text-secondary)',
              background: isSettingsActive ? 'var(--color-bg-active)' : undefined,
              borderLeft: isSettingsActive ? '2px solid var(--color-accent-primary)' : '2px solid transparent',
            }}
          >
            <Settings
              size={16}
              strokeWidth={1.85}
              aria-hidden="true"
              style={{ color: isSettingsActive ? 'var(--color-accent-blue)' : 'var(--color-text-muted)' }}
            />
            <span>Settings</span>
          </div>
        </NavLink>
      </div>
    </div>
  )
}

export function Sidebar({ mobileOpen = false, onClose }: SidebarProps) {
  return (
    <>
      {/* Desktop fixed rail */}
      <aside
        className="hidden lg:flex fixed left-0 top-0 bottom-0 z-30 flex-col"
        style={{
          width: 240,
          background: 'var(--color-bg-primary)',
          borderRight: '1px solid var(--color-border-subtle)',
        }}
      >
        <SidebarContent />
      </aside>

      {/* Mobile / tablet slide-over drawer */}
      {mobileOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex">
          <div
            className="fixed inset-0"
            style={{ background: 'rgba(2, 6, 23, 0.7)' }}
            onClick={onClose}
            aria-hidden="true"
          />
          <aside
            className="relative z-10 flex flex-col w-64 max-w-[80vw] h-full"
            style={{
              background: 'var(--color-bg-primary)',
              borderRight: '1px solid var(--color-border-default)',
            }}
          >
            <SidebarContent onNavigate={onClose} />
          </aside>
        </div>
      )}
    </>
  )
}
