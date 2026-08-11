import { useEffect, useRef, useState, useCallback } from 'react'

interface WSMessage {
  event: string
  data?: Record<string, unknown>
  [key: string]: unknown
}

interface UseWebSocketOptions {
  url: string
  onMessage?: (msg: WSMessage) => void
  reconnectDelay?: number
  enabled?: boolean
}

type WSStatus = 'connecting' | 'connected' | 'disconnected' | 'error'

export function useWebSocket({ url, onMessage, reconnectDelay = 3000, enabled = true }: UseWebSocketOptions) {
  const [status, setStatus] = useState<WSStatus>('disconnected')
  const [lastMessage, setLastMessage] = useState<WSMessage | null>(null)
  const wsRef = useRef<WebSocket | null>(null)
  const reconnectTimer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const mountedRef = useRef(true)

  const connect = useCallback(() => {
    if (!enabled || !mountedRef.current) return
    try {
      setStatus('connecting')
      const ws = new WebSocket(url)
      wsRef.current = ws
      ws.onopen = () => {
        if (!mountedRef.current) return
        setStatus('connected')
        ws.send(JSON.stringify({ event: 'subscribe', channel: 'all' }))
      }
      ws.onmessage = (e) => {
        if (!mountedRef.current) return
        try {
          const msg: WSMessage = JSON.parse(e.data)
          setLastMessage(msg)
          onMessage?.(msg)
        } catch { /* ignore */ }
      }
      ws.onerror = () => { if (mountedRef.current) setStatus('error') }
      ws.onclose = () => {
        if (!mountedRef.current) return
        setStatus('disconnected')
        reconnectTimer.current = setTimeout(() => { if (mountedRef.current) connect() }, reconnectDelay)
      }
    } catch { setStatus('error') }
  }, [url, enabled, onMessage, reconnectDelay])

  const disconnect = useCallback(() => {
    if (reconnectTimer.current) clearTimeout(reconnectTimer.current)
    wsRef.current?.close()
    wsRef.current = null
    setStatus('disconnected')
  }, [])

  const send = useCallback((data: unknown) => {
    if (wsRef.current?.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify(data))
    }
  }, [])

  useEffect(() => {
    mountedRef.current = true
    if (enabled) connect()
    return () => { mountedRef.current = false; disconnect() }
  }, [enabled])

  return { status, lastMessage, send, disconnect }
}

export function getWebSocketUrl(path: string = '/ws'): string {
  const apiBase = (import.meta.env.VITE_API_URL as string) || 'http://localhost:8000'
  const wsBase = apiBase.replace(/^http/, 'ws')
  return `${wsBase}/api/v1${path}?token=demo`
}
