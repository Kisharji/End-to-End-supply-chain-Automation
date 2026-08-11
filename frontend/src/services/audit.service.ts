import api from '@/lib/api'
import type { AuditLogListResponse } from '@/types/audit'

export const AuditService = {
  getLogs: async (skip: number = 0, limit: number = 50): Promise<AuditLogListResponse> => {
    const { data } = await api.get<AuditLogListResponse>('/audit/', {
      params: { skip, limit }
    })
    return data
  }
}
