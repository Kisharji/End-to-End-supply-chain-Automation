import { useState } from 'react'
import { Outlet } from 'react-router'
import { Sidebar } from './Sidebar'
import { Header } from './Header'

export function MainLayout() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  return (
    <div className="min-h-dvh flex flex-col" style={{ background: 'var(--color-bg-canvas)', color: 'var(--color-text-primary)' }}>
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:px-3 focus:py-2 focus:rounded-md"
        style={{ background: 'var(--color-accent-primary)', color: '#ffffff', fontSize: 12, fontWeight: 600 }}
      >
        Skip to main content
      </a>

      <Sidebar mobileOpen={mobileMenuOpen} onClose={() => setMobileMenuOpen(false)} />

      <div className="flex flex-col flex-1 min-w-0 lg:pl-[240px]">
        <Header onOpenMenu={() => setMobileMenuOpen(true)} />
        <main id="main-content" tabIndex={-1} className="flex-1 min-w-0 p-4 md:p-6 outline-none">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
