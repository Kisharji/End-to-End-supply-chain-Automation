import { useState } from 'react'
import { useNavigate } from 'react-router'
import { Eye, EyeOff, Activity, AlertCircle } from 'lucide-react'
import { useAuthStore } from '@/stores/authStore'
import api from '@/lib/api'

export default function LoginPage() {
  const navigate = useNavigate()
  const login = useAuthStore((s) => s.login)
  const [email, setEmail] = useState('admin@shopsphere.com')
  const [password, setPassword] = useState('admin123')
  const [showPassword, setShowPassword] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)
    setError('')
    try {
      const formData = new URLSearchParams()
      formData.append('username', email.trim())
      formData.append('password', password)

      const response = await api.post('/auth/login', formData, {
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      })
      const tokens = response.data

      login(tokens, {
        id: 'usr-temp',
        email,
        username: 'admin',
        full_name: 'Admin User',
        role: 'admin',
        is_active: true,
        created_at: new Date().toISOString(),
      })

      const profileResponse = await api.get('/auth/me')
      useAuthStore.getState().setUser(profileResponse.data)
      navigate('/dashboard')
    } catch (err) {
      console.error('Authentication failed', err)
      setError('Authentication failed. Verify your email and password and try again.')
      localStorage.removeItem('accessToken')
      localStorage.removeItem('refreshToken')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <main
      className="min-h-dvh flex items-center justify-center p-4"
      style={{ background: 'var(--color-bg-canvas)', color: 'var(--color-text-primary)' }}
    >
      <div className="w-full max-w-[380px]">
        <div className="flex items-center gap-3 mb-6">
          <div
            className="flex items-center justify-center rounded-md shrink-0"
            style={{ width: 36, height: 36, background: 'var(--color-accent-primary)' }}
          >
            <Activity size={18} color="#ffffff" strokeWidth={2.25} aria-hidden="true" />
          </div>
          <div>
            <div style={{ fontSize: 16, fontWeight: 700, color: 'var(--color-text-primary)', letterSpacing: '-0.01em' }}>
              ShopSphere Control Tower
            </div>
            <div style={{ fontSize: 12, color: 'var(--color-text-muted)' }}>
              Enterprise Fulfillment Operations
            </div>
          </div>
        </div>

        <section className="panel" style={{ padding: 24 }}>
          <h1 style={{ fontSize: 16, fontWeight: 600, color: 'var(--color-text-primary)', marginBottom: 18 }}>
            Sign in to your account
          </h1>

          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <div>
              <label
                htmlFor="login-email"
                className="block mb-1.5"
                style={{ fontSize: 12, fontWeight: 500, color: 'var(--color-text-secondary)' }}
              >
                Email address
              </label>
              <input
                id="login-email"
                type="email"
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="control-input"
                required
              />
            </div>

            <div>
              <label
                htmlFor="login-password"
                className="block mb-1.5"
                style={{ fontSize: 12, fontWeight: 500, color: 'var(--color-text-secondary)' }}
              >
                Password
              </label>
              <div className="relative">
                <input
                  id="login-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="control-input"
                  style={{ paddingRight: 38 }}
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-2 top-1/2 -translate-y-1/2 p-1 rounded hover:bg-[var(--color-bg-hover)]"
                  style={{ color: 'var(--color-text-muted)' }}
                >
                  {showPassword ? <EyeOff size={15} aria-hidden="true" /> : <Eye size={15} aria-hidden="true" />}
                </button>
              </div>
            </div>

            {error && (
              <div
                role="alert"
                className="flex items-start gap-2 rounded-md px-3 py-2 text-xs"
                style={{
                  background: 'rgba(239, 68, 68, 0.12)',
                  border: '1px solid rgba(239, 68, 68, 0.3)',
                  color: 'var(--color-status-error)',
                }}
              >
                <AlertCircle size={14} aria-hidden="true" className="shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={isLoading}
              className="btn btn-primary w-full mt-1"
              style={{ minHeight: 38 }}
            >
              {isLoading ? 'Signing in…' : 'Sign In'}
            </button>
          </form>
        </section>

        <div
          className="mt-4 rounded-md px-3 py-2.5 text-xs"
          style={{
            background: 'var(--color-bg-primary)',
            border: '1px solid var(--color-border-subtle)',
            color: 'var(--color-text-muted)',
          }}
        >
          Demo mode — default operator credentials are pre-filled.
        </div>
      </div>
    </main>
  )
}
