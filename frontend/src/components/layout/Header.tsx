import { useState, useRef, useEffect } from 'react'
import { useLocation } from 'react-router'
import {
  Search, Bell, ChevronDown, User, LogOut,
  Settings, RefreshCw, Command
} from 'lucide-react'
import { useAuthStore } from '@/stores/authStore'
import { getInitials } from '@/lib/utils'

const BREADCRUMB_MAP: Record<string, string> = {
  '/dashboard': 'Overview',
  '/digital-twin': 'Digital Twin',
  '/inventory': 'Inventory',
  '/rfid': 'RFID / IoT',
  '/ai-agents': 'AI Agents',
  '/optimization': 'Optimization',
  '/rag-assistant': 'RAG Assistant',
  '/scenarios': 'Scenarios',
  '/reports': 'Reports',
  '/audit': 'Audit Log',
  '/settings': 'Settings',
}

export function Header() {
  const user = useAuthStore((s) => s.user)
  const logout = useAuthStore((s) => s.logout)
  const location = useLocation()
  const [userMenuOpen, setUserMenuOpen] = useState(false)
  const menuRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setUserMenuOpen(false)
      }
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [])

  const pageTitle = BREADCRUMB_MAP[location.pathname] ?? 'Dashboard'

  return (
    <header
      className="flex items-center justify-between z-30"
      style={{
        padding: 'var(--space-4) var(--space-8)',
        background: 'var(--color-bg-canvas)',
        borderBottom: '1px solid var(--color-border-subtle)',
        height: 72,
        flexShrink: 0,
      }}
    >
      {/* Left: breadcrumb */}
      <div className="flex items-center gap-3">
        <span style={{ fontSize: 14, fontWeight: 500, color: 'var(--color-text-secondary)', letterSpacing: '-0.01em' }}>ShopSphere</span>
        <span style={{ fontSize: 14, color: 'var(--color-border-strong)' }}>/</span>
        <span style={{ fontSize: 14, fontWeight: 600, color: 'var(--color-text-primary)', letterSpacing: '-0.01em' }}>{pageTitle}</span>
      </div>

      {/* Center: search */}
      <div
        className="flex items-center gap-3 rounded-lg transition-all duration-200"
        style={{
          width: 380,
          padding: '8px 12px',
          background: 'var(--color-bg-primary)',
          border: '1px solid var(--color-border-default)',
          boxShadow: '0 1px 2px rgba(0,0,0,0.1) inset',
        }}
      >
        <Search size={16} style={{ color: 'var(--color-text-muted)', flexShrink: 0 }} />
        <input
          type="text"
          placeholder="Search for orders, products..."
          style={{
            flex: 1,
            background: 'transparent',
            border: 'none',
            outline: 'none',
            fontSize: 13,
            color: 'var(--color-text-primary)',
          }}
        />
        <kbd className="flex items-center gap-1" style={{ fontSize: 10, fontWeight: 600, color: 'var(--color-text-muted)', background: 'var(--color-bg-secondary)', padding: '2px 6px', borderRadius: 4, border: '1px solid var(--color-border-default)' }}>
          <Command size={10} /> K
        </kbd>
      </div>

      {/* Right: status + user */}
      <div className="flex items-center gap-5">
        {/* Live status */}
        <div className="flex items-center gap-2" style={{ fontSize: 12, fontWeight: 500, color: 'var(--color-text-secondary)' }}>
          <span className="status-dot dot-ok dot-pulse" />
          <span>Live</span>
        </div>

        <div style={{ width: 1, height: 24, background: 'var(--color-border-default)' }} />

        {/* Alerts bell */}
        <button className="relative flex items-center justify-center transition-colors duration-200" style={{ width: 32, height: 32, borderRadius: 8, background: 'transparent', border: 'none', cursor: 'pointer', color: 'var(--color-text-secondary)' }} onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.background = 'var(--color-bg-hover)'; (e.currentTarget as HTMLElement).style.color = 'var(--color-text-primary)' }} onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.background = 'transparent'; (e.currentTarget as HTMLElement).style.color = 'var(--color-text-secondary)' }}>
          <Bell size={18} strokeWidth={2} />
          <span
            className="absolute shadow-sm"
            style={{
              top: 2, right: 2,
              width: 16, height: 16,
              background: 'var(--color-status-error)',
              borderRadius: '50%',
              fontSize: 9,
              fontWeight: 700,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#fff',
            }}
          >
            3
          </span>
        </button>

        {/* User menu */}
        <div className="relative" ref={menuRef}>
          <button
            className="flex items-center gap-2 transition-all duration-200 rounded-full"
            style={{ padding: '4px', paddingRight: '12px', background: 'var(--color-bg-primary)', border: '1px solid var(--color-border-default)', cursor: 'pointer' }}
            onClick={() => setUserMenuOpen(!userMenuOpen)}
            onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.borderColor = 'var(--color-border-strong)' }}
            onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.borderColor = 'var(--color-border-default)' }}
          >
            <div
              className="flex items-center justify-center rounded-full"
              style={{ width: 26, height: 26, background: 'var(--color-accent-primary)', fontSize: 12, fontWeight: 600, color: '#fff' }}
            >
              {user ? getInitials(user.full_name) : <User size={14} color="#fff" strokeWidth={2.5} />}
            </div>
            <span style={{ fontSize: 13, fontWeight: 500, color: 'var(--color-text-primary)' }}>{user?.full_name?.split(' ')[0] ?? 'Admin'}</span>
            <ChevronDown size={14} style={{ color: 'var(--color-text-muted)' }} />
          </button>

          {userMenuOpen && (
            <div
              className="absolute right-0 rounded-xl fade-up"
              style={{
                top: 48,
                width: 220,
                background: 'rgba(24, 24, 27, 0.95)',
                backdropFilter: 'blur(16px)',
                WebkitBackdropFilter: 'blur(16px)',
                border: '1px solid var(--color-border-strong)',
                boxShadow: '0 12px 40px rgba(0,0,0,0.4), 0 0 0 1px rgba(255,255,255,0.02) inset',
                zIndex: 100,
                overflow: 'hidden'
              }}
            >
              <div style={{ padding: '16px', borderBottom: '1px solid var(--color-border-subtle)', background: 'var(--color-bg-primary)' }}>
                <div style={{ fontSize: 14, fontWeight: 600, color: 'var(--color-text-primary)' }}>{user?.full_name ?? 'System Admin'}</div>
                <div style={{ fontSize: 12, color: 'var(--color-text-muted)', marginTop: 2, fontWeight: 500 }}>{user?.email ?? 'admin@shopsphere.com'}</div>
              </div>
              <div style={{ padding: '8px' }}>
                {[
                  { icon: User, label: 'View Profile' },
                  { icon: Settings, label: 'Preferences' },
                ].map(({ icon: Icon, label }) => (
                  <button
                    key={label}
                    className="flex items-center gap-3 w-full text-left rounded-lg transition-colors duration-150"
                    style={{ padding: '8px 12px', fontSize: 13, fontWeight: 500, color: 'var(--color-text-secondary)', background: 'none', border: 'none', cursor: 'pointer' }}
                    onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.background = 'var(--color-bg-hover)'; (e.currentTarget as HTMLElement).style.color = 'var(--color-text-primary)' }}
                    onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.background = 'transparent'; (e.currentTarget as HTMLElement).style.color = 'var(--color-text-secondary)' }}
                  >
                    <Icon size={16} />
                    {label}
                  </button>
                ))}
                <div style={{ borderTop: '1px solid var(--color-border-subtle)', margin: '8px 0' }} />
                <button
                  className="flex items-center gap-3 w-full text-left rounded-lg transition-colors duration-150"
                  style={{ padding: '8px 12px', fontSize: 13, fontWeight: 500, color: 'var(--color-status-error)', background: 'none', border: 'none', cursor: 'pointer' }}
                  onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.background = 'rgba(239, 68, 68, 0.1)' }}
                  onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.background = 'transparent' }}
                  onClick={logout}
                >
                  <LogOut size={16} />
                  Sign Out
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  )
}
