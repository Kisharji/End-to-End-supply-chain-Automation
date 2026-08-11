export type Status = 'active' | 'inactive' | 'pending' | 'error' | 'maintenance'
export type Severity = 'critical' | 'high' | 'medium' | 'low' | 'info'

export interface PaginatedResponse<T> {
  items: T[]
  total: number
  page: number
  page_size: number
  total_pages: number
}

export interface ApiError {
  detail: string
  error_code?: string
}
