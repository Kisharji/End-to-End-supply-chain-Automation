import { useState, useRef, useEffect } from 'react'
import { useLocation, useNavigate } from 'react-router'
import {
  Search, ChevronDown, User, LogOut, Settings, Command,
  Menu, Sun, Moon, FlaskConical, CornerDownLeft,
} from 'lucide-react'
import { useAuthStore } from '@/stores/authStore'
import { useTheme } from '@/hooks/useTheme'
import { getInitials } from '@/lib/utils'
import { NAV_SECTIONS } from './Sidebar'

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

const ALL_ROUTES = [
  ...NAV_SECTIONS.flatMap((s) => s.items.map((item) => ({ ...item, section: s.title }))),
  { label: 'Settings', path: '/settings', icon: Settings, section: 'System' },
]

interface HeaderProps {
  onOpenMenu?: () => void
}

export function Header({ onOpenMenu }: HeaderProps) {
  const user = useAuthStore((s) => s.user)
  const logout = useAuthStore((s) => s.logout)
  const { isDark, toggleTheme } = useTheme()
  const location = useLocation()
  const navigate = useNavigate()

  const [userMenuOpen, setUserMenuOpen] = useState(false)
  const [paletteOpen, setPaletteOpen] = useState(false)
  const [query, setQuery] = useState('')

  const menuRef = useRef<HTMLDivElement>(null)
  const searchInputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setUserMenuOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        setPaletteOpen((prev) => !prev)
      } else if (e.key === 'Escape') {
        setPaletteOpen(false)
        setUserMenuOpen(false)
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [])

  useEffect(() => {
    if (paletteOpen) {
      setQuery('')
      setTimeout(() => searchInputRef.current?.focus(), 0)
    }
  }, [paletteOpen])

  const filteredRoutes = ALL_ROUTES.filter((r) =>
    `${r.label} ${r.section}`.toLowerCase().includes(query.trim().toLowerCase()),
  )

  const pageTitle = BREADCRUMB_MAP[location.pathname] ?? 'Dashboard'

  return (
    <>
      <header
        className="sticky top-0 z-20 flex items-center justify-between gap-3 px-4 md:px-6"
        style={{
          height: 56,
          background: 'var(--color-bg-primary)',
          borderBottom: '1px solid var(--color-border-subtle)',
          flexShrink: 0,
        }}
      >
        {/* Left: mobile menu + breadcrumb */}
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={onOpenMenu}
            aria-label="Open navigation menu"
            className="lg:hidden btn-ghost rounded-md p-2"
            style={{ border: '1px solid var(--color-border-subtle)' }}
          >
            <Menu size={16} aria-hidden="true" />
          </button>

          <div className="flex items-center gap-2 min-w-0 text-sm">
            <span className="hidden sm:inline" style={{ color: 'var(--color-text-muted)', fontWeight: 500 }}>
              ShopSphere
            </span>
            <span className="hidden sm:inline" style={{ color: 'var(--color-border-strong)' }}>/</span>
            <span className="truncate" style={{ fontWeight: 600, color: 'var(--color-text-primary)' }}>
              {pageTitle}
            </span>
          </div>
        </div>

        {/* Center: quick command trigger */}
        <button
          type="button"
          onClick={() => setPaletteOpen(true)}
          aria-label="Jump to module (Ctrl+K)"
          className="hidden md:flex items-center gap-2.5 rounded-md px-3 py-1.5 text-left transition-colors hover:border-[var(--color-border-strong)]"
          style={{
            width: 320,
            background: 'var(--color-bg-canvas)',
            border: '1px solid var(--color-border-default)',
          }}
        >
          <Search size={14} aria-hidden="true" style={{ color: 'var(--color-text-muted)', flexShrink: 0 }} />
          <span className="flex-1 truncate" style={{ fontSize: 12, color: 'var(--color-text-muted)' }}>
            Jump to view or module…
          </span>
          <kbd
            className="flex items-center gap-0.5 px-1.5 py-0.5 rounded"
            style={{
              fontFamily: 'var(--font-mono)',
              fontSize: 10,
              fontWeight: 600,
              color: 'var(--color-text-muted)',
              background: 'var(--color-bg-secondary)',
              border: '1px solid var(--color-border-subtle)',
            }}
          >
            <Command size={10} aria-hidden="true" /> K
          </kbd>
        </button>

        {/* Right: telemetry indicator, scenarios shortcut, theme, user */}
        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          <div className="hidden sm:flex items-center gap-1.5 px-2 py-1 rounded" style={{ fontSize: 11, fontWeight: 500, color: 'var(--color-text-secondary)', background: 'var(--color-bg-secondary)' }}>
            <span className="status-dot dot-ok dot-pulse" />
            <span>Live</span>
          </div>

          <button
            type="button"
            onClick={() => navigate('/scenarios')}
            aria-label="Open disruption scenarios"
            title="Disruption Scenarios"
            className="btn-ghost rounded-md p-2"
          >
            <FlaskConical size={16} aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={toggleTheme}
            aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
            title={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
            className="btn-ghost rounded-md p-2"
          >
            {isDark ? <Sun size={16} aria-hidden="true" /> : <Moon size={16} aria-hidden="true" />}
          </button>

          {/* User menu */}
          <div className="relative" ref={menuRef}>
            <button
              type="button"
              aria-expanded={userMenuOpen}
              aria-haspopup="menu"
              onClick={() => setUserMenuOpen(!userMenuOpen)}
              className="flex items-center gap-2 rounded-md px-2 py-1 transition-colors hover:border-[var(--color-border-strong)]"
              style={{
                background: 'var(--color-bg-secondary)',
                border: '1px solid var(--color-border-default)',
              }}
            >
              <div
                className="flex items-center justify-center rounded"
                style={{
                  width: 24,
                  height: 24,
                  background: 'var(--color-accent-primary)',
                  fontSize: 11,
                  fontWeight: 600,
                  color: '#fff',
                }}
              >
                {user ? getInitials(user.full_name) : <User size={13} color="#fff" aria-hidden="true" />}
              </div>
              <span className="hidden sm:inline" style={{ fontSize: 12, fontWeight: 500, color: 'var(--color-text-primary)' }}>
                {user?.full_name?.split(' ')[0] ?? 'Admin'}
              </span>
              <ChevronDown size={13} aria-hidden="true" style={{ color: 'var(--color-text-muted)' }} />
            </button>

            {userMenuOpen && (
              <div
                role="menu"
                className="absolute right-0 mt-2 w-56 rounded-md fade-up overflow-hidden"
                style={{
                  background: 'var(--color-bg-primary)',
                  border: '1px solid var(--color-border-default)',
                  boxShadow: '0 12px 32px rgba(0, 0, 0, 0.28)',
                  zIndex: 100,
                }}
              >
                <div className="px-3.5 py-3" style={{ borderBottom: '1px solid var(--color-border-subtle)', background: 'var(--color-bg-secondary)' }}>
                  <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--color-text-primary)' }}>
                    {user?.full_name ?? 'System Admin'}
                  </div>
                  <div className="truncate" style={{ fontSize: 11, color: 'var(--color-text-muted)', marginTop: 1 }}>
                    {user?.email ?? 'admin@shopsphere.com'}
                  </div>
                </div>
                <div className="p-1.5">
                  <button
                    type="button"
                    role="menuitem"
                    className="flex items-center gap-2.5 w-full text-left rounded px-2.5 py-2 text-xs font-medium transition-colors hover:bg-[var(--color-bg-hover)]"
                    style={{ color: 'var(--color-text-secondary)' }}
                    onClick={() => {
                      setUserMenuOpen(false)
                      navigate('/settings')
                    }}
                  >
                    <Settings size={14} aria-hidden="true" />
                    System Settings
                  </button>
                  <div style={{ borderTop: '1px solid var(--color-border-subtle)', margin: '4px 0' }} />
                  <button
                    type="button"
                    role="menuitem"
                    className="flex items-center gap-2.5 w-full text-left rounded px-2.5 py-2 text-xs font-medium transition-colors hover:bg-[var(--color-bg-hover)]"
                    style={{ color: 'var(--color-status-error)' }}
                    onClick={() => {
                      setUserMenuOpen(false)
                      logout()
                    }}
                  >
                    <LogOut size={14} aria-hidden="true" />
                    Sign Out
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Command Palette Modal */}
      {paletteOpen && (
        <div
          className="fixed inset-0 z-50 flex items-start justify-center pt-20 px-4"
          style={{ background: 'rgba(2, 6, 23, 0.65)' }}
          onClick={() => setPaletteOpen(false)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Quick module navigation"
            className="w-full max-w-md rounded-md overflow-hidden fade-up"
            style={{
              background: 'var(--color-bg-primary)',
              border: '1px solid var(--color-border-default)',
              boxShadow: '0 20px 50px rgba(0, 0, 0, 0.45)',
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center gap-2.5 px-3.5 py-2.5" style={{ borderBottom: '1px solid var(--color-border-subtle)' }}>
              <Search size={15} aria-hidden="true" style={{ color: 'var(--color-text-muted)' }} />
              <input
                ref={searchInputRef}
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && filteredRoutes[0]) {
                    navigate(filteredRoutes[0].path)
                    setPaletteOpen(false)
                  }
                }}
                placeholder="Go to page (e.g. Inventory, AI Agents, RAG)..."
                className="flex-1 bg-transparent border-none outline-none text-sm"
                style={{ color: 'var(--color-text-primary)' }}
              />
              <button
                type="button"
                onClick={() => setPaletteOpen(false)}
                className="px-1.5 py-0.5 rounded text-[10px] font-mono"
                style={{ background: 'var(--color-bg-secondary)', color: 'var(--color-text-muted)', border: '1px solid var(--color-border-subtle)' }}
              >
                ESC
              </button>
            </div>
            <div className="max-h-72 overflow-y-auto p-1.5">
              {filteredRoutes.length === 0 ? (
                <div className="py-6 text-center text-xs" style={{ color: 'var(--color-text-muted)' }}>
                  No matching views found.
                </div>
              ) : (
                filteredRoutes.map((route) => (
                  <button
                    key={route.path}
                    type="button"
                    onClick={() => {
                      navigate(route.path)
                      setPaletteOpen(false)
                    }}
                    className="flex items-center justify-between gap-3 w-full text-left rounded px-3 py-2 transition-colors hover:bg-[var(--color-bg-hover)]"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <route.icon size={15} aria-hidden="true" style={{ color: 'var(--color-accent-blue)' }} />
                      <span className="text-sm font-medium truncate" style={{ color: 'var(--color-text-primary)' }}>
                        {route.label}
                      </span>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <span className="text-[11px]" style={{ color: 'var(--color-text-muted)' }}>
                        {route.section}
                      </span>
                      <CornerDownLeft size={12} aria-hidden="true" style={{ color: 'var(--color-text-disabled)' }} />
                    </div>
                  </button>
                ))
              )}
            </div>
          </div>
        </div>
      )}
    </>
  )
}
