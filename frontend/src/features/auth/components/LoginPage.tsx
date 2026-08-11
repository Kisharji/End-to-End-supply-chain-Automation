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

      // 1. Authenticate with backend and receive JWT token
      const response = await api.post('/auth/login', formData, {
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' }
      })
      const tokens = response.data

      // 2. Initialize global store with tokens so Axios request interceptor picks them up
      login(tokens, { 
        id: 'usr-temp', 
        email, 
        username: 'admin', 
        full_name: 'Admin User', 
        role: 'admin', 
        is_active: true, 
        created_at: new Date().toISOString() 
      })

      // 3. Fetch the actual database user profile details
      const profileResponse = await api.get('/auth/me')
      const user = profileResponse.data

      // 4. Update the store with the real authenticated user details
      useAuthStore.getState().setUser(user)
      
      // 5. Redirect to dashboard
      navigate('/dashboard')
    } catch (err: any) {
      console.error("Authentication failed", err)
      setError('Authentication failed. Check your credentials.')
      // Clean up local storage if profile call failed
      localStorage.removeItem('accessToken')
      localStorage.removeItem('refreshToken')
    } finally {
      setIsLoading(false)
    }
  }

  const inputStyle: React.CSSProperties = {
    width: '100%',
    padding: '7px 10px',
    borderRadius: 4,
    background: 'var(--color-bg-canvas)',
    border: '1px solid var(--color-border-default)',
    color: 'var(--color-text-primary)',
    fontSize: 13,
    outline: 'none',
    transition: 'border-color 0.15s',
  }

  const labelStyle: React.CSSProperties = {
    display: 'block',
    fontSize: 12,
    fontWeight: 500,
    color: 'var(--color-text-secondary)',
    marginBottom: 4,
  }

  return (
    <div
      className="flex items-center justify-center"
      style={{ minHeight: '100vh', background: 'var(--color-bg-canvas)' }}
    >
      <div style={{ width: 360 }}>
        {/* Logo */}
        <div className="flex items-center gap-3 mb-8">
          <div
            className="flex items-center justify-center rounded"
            style={{ width: 32, height: 32, background: 'var(--color-accent-blue)' }}
          >
            <Activity size={16} color="#fff" strokeWidth={2.5} />
          </div>
          <div>
            <div style={{ fontSize: 15, fontWeight: 600, color: 'var(--color-text-primary)' }}>
              ShopSphere Control Tower
            </div>
            <div style={{ fontSize: 11, color: 'var(--color-text-muted)' }}>
              Enterprise Fulfillment Operations
            </div>
          </div>
        </div>

        {/* Card */}
        <div
          className="panel"
          style={{ padding: 24 }}
        >
          <h1 style={{ fontSize: 14, fontWeight: 600, color: 'var(--color-text-primary)', marginBottom: 20 }}>
            Sign in to your account
          </h1>

          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div>
              <label style={labelStyle}>Email</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                style={inputStyle}
                onFocus={(e) => { e.currentTarget.style.borderColor = 'var(--color-accent-blue)' }}
                onBlur={(e) => { e.currentTarget.style.borderColor = 'var(--color-border-default)' }}
                required
              />
            </div>

            <div>
              <label style={labelStyle}>Password</label>
              <div style={{ position: 'relative' }}>
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  style={{ ...inputStyle, paddingRight: 34 }}
                  onFocus={(e) => { e.currentTarget.style.borderColor = 'var(--color-accent-blue)' }}
                  onBlur={(e) => { e.currentTarget.style.borderColor = 'var(--color-border-default)' }}
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  style={{
                    position: 'absolute', right: 8, top: '50%', transform: 'translateY(-50%)',
                    background: 'none', border: 'none', cursor: 'pointer', color: 'var(--color-text-muted)', padding: 0,
                  }}
                >
                  {showPassword ? <EyeOff size={14} /> : <Eye size={14} />}
                </button>
              </div>
            </div>

            {error && (
              <div
                className="flex items-center gap-2"
                style={{
                  padding: '8px 10px',
                  borderRadius: 4,
                  background: 'rgba(218,54,51,0.1)',
                  border: '1px solid rgba(218,54,51,0.3)',
                  fontSize: 12,
                  color: 'var(--color-status-error)',
                }}
              >
                <AlertCircle size={13} />
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={isLoading}
              className="btn btn-primary"
              style={{ width: '100%', justifyContent: 'center', padding: '8px 0', fontSize: 13, marginTop: 2, opacity: isLoading ? 0.7 : 1 }}
            >
              {isLoading ? (
                <div style={{ width: 14, height: 14, border: '2px solid rgba(255,255,255,0.3)', borderTopColor: '#fff', borderRadius: '50%', animation: 'spin 0.7s linear infinite' }} />
              ) : 'Sign In'}
            </button>
          </form>
        </div>

        {/* Demo note */}
        <div
          style={{
            marginTop: 16,
            padding: '8px 12px',
            borderRadius: 4,
            background: 'rgba(56,139,253,0.08)',
            border: '1px solid rgba(56,139,253,0.2)',
            fontSize: 11,
            color: 'var(--color-text-muted)',
          }}
        >
          Demo mode — credentials pre-filled. Use as-is to enter.
        </div>
      </div>

      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  )
}
