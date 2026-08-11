import { Outlet } from 'react-router'
import { Sidebar } from './Sidebar'
import { Header } from './Header'

import bgVideo from '../../../../make_the_back_ground_colour_as.mp4'

export function MainLayout() {
  return (
    <div className="flex relative overflow-hidden" style={{ minHeight: '100vh', background: 'var(--color-bg-canvas)' }}>
      <div className="z-10 flex w-full h-full">
        <Sidebar />
        <div className="flex flex-col flex-1 relative" style={{ marginLeft: 280, minWidth: 0 }}>
          <Header />
          
          {/* 3D Background Video (Fixed behind main content) */}
          <div className="absolute inset-0 pointer-events-none z-0" style={{ top: 72 }}>
            <video
              autoPlay
              loop
              muted
              playsInline
              className="w-full h-full object-cover"
              style={{ opacity: 0.35, filter: 'saturate(1.2) contrast(1.1)' }}
            >
              <source src={bgVideo} type="video/mp4" />
            </video>
            {/* Ultra-subtle ambient glow */}
            <div 
              className="absolute inset-0 opacity-40" 
              style={{
                background: `radial-gradient(circle at 50% 0%, rgba(59, 130, 246, 0.08), transparent 50%)`,
              }}
            />
          </div>

          <main className="flex-1 overflow-y-auto overflow-x-hidden relative z-10" style={{ padding: 0 }}>
            <Outlet />
          </main>
        </div>
      </div>
    </div>
  )
}
