import api from '@/lib/api'
import type { TokenResponse, User } from '@/types/auth'

export const authService = {
  async login(email: string, password: string): Promise<TokenResponse> {
    const formData = new URLSearchParams()
    formData.append('username', email)
    formData.append('password', password)
    const { data } = await api.post<TokenResponse>('/auth/login', formData, {
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    })
    return data
  },

  async register(payload: { email: string; username: string; password: string; full_name: string }): Promise<User> {
    const { data } = await api.post<User>('/auth/register', payload)
    return data
  },

  async getCurrentUser(): Promise<User> {
    const { data } = await api.get<User>('/auth/me')
    return data
  },

  async refreshToken(refreshToken: string): Promise<TokenResponse> {
    const { data } = await api.post<TokenResponse>('/auth/refresh', { refresh_token: refreshToken })
    return data
  },
}
