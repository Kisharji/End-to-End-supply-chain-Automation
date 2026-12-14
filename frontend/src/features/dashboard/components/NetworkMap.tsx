import { useEffect, useState } from 'react'
import { MapContainer, TileLayer, CircleMarker, Popup, Polyline, Tooltip } from 'react-leaflet'
import { Panel } from '@/components/common/Panel'
import { useTheme } from '@/hooks/useTheme'
import api from '@/lib/api'

function markerColor(util: number, status: string) {
  if (status === 'degraded') return '#f59e0b'
  if (util > 85) return '#ef4444'
  if (util > 70) return '#f59e0b'
  return '#10b981'
}

export function NetworkMap() {
  const { isDark } = useTheme()
  const [mounted, setMounted] = useState(false)
  const [nodes, setNodes] = useState<any[]>([])
  const [edges, setEdges] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  const fetchMapData = async () => {
    try {
      const response = await api.get('/warehouses/network/topology')
      setNodes(response.data.nodes)
      setEdges(response.data.edges)
    } catch (err) {
      console.error('Failed to load map topology', err)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    setMounted(true)
    fetchMapData()
    const interval = setInterval(fetchMapData, 5000)
    return () => clearInterval(interval)
  }, [])

  if (!mounted || loading) {
    return (
      <Panel title="Network Topology Map" subtitle="Connecting live logistics nodes">
        <div
          className="flex items-center justify-center rounded"
          style={{ height: 380, background: 'var(--color-bg-secondary)' }}
        >
          <span style={{ fontSize: 12, fontWeight: 500, color: 'var(--color-text-muted)' }}>
            Loading network map…
          </span>
        </div>
      </Panel>
    )
  }

  const normalizedNodes = Array.isArray(nodes) ? nodes : []
  const normalizedEdges = Array.isArray(edges) ? edges : []

  const warehouses = normalizedNodes.filter((n) => n.type === 'warehouse')
  const hubs = normalizedNodes.filter((n) => n.type === 'hub')

  const routeLines = normalizedEdges
    .filter((e) => e.id.startsWith('e-route-'))
    .map((edge) => {
      const srcNode = normalizedNodes.find((n) => n.id === edge.source)
      const tgtNode = normalizedNodes.find((n) => n.id === edge.target)
      if (!srcNode || !tgtNode) return null

      const fromLat = srcNode.data.lat
      const fromLng = srcNode.data.lng
      const toLat = tgtNode.data.lat
      const toLng = tgtNode.data.lng
      if (fromLat === undefined || toLat === undefined) return null

      return {
        id: edge.id,
        from: [fromLat, fromLng] as [number, number],
        to: [toLat, toLng] as [number, number],
        animated: edge.animated,
      }
    })
    .filter(Boolean)

  const activeRoutesCount = routeLines.filter((r) => r?.animated).length
  const tileUrl = isDark
    ? 'https://{s}.basemaps.cartocdn.com/dark_nolabels/{z}/{x}/{y}{r}.png'
    : 'https://{s}.basemaps.cartocdn.com/light_nolabels/{z}/{x}/{y}{r}.png'

  return (
    <Panel
      title="Network Topology Map"
      subtitle={`India · ${warehouses.length} warehouses · ${activeRoutesCount} active routes`}
      noPad
      actions={
        <div className="flex items-center gap-3" style={{ fontSize: 11, fontWeight: 500, color: 'var(--color-text-muted)' }}>
          <span className="flex items-center gap-1.5"><span className="status-dot dot-ok" />Healthy</span>
          <span className="flex items-center gap-1.5"><span className="status-dot dot-warning" />Degraded</span>
          <span className="flex items-center gap-1.5"><span className="status-dot dot-error" />&gt;85% util</span>
        </div>
      }
    >
      <div aria-label="India fulfillment network map showing warehouses, delivery hubs, and route statuses">
        <MapContainer
          center={[20.5, 78.5]}
          zoom={4.5}
          style={{ height: 390, width: '100%' }}
          zoomControl={true}
          attributionControl={true}
          scrollWheelZoom={true}
        >
          <TileLayer
            url={tileUrl}
            attribution="&copy; OpenStreetMap &copy; CARTO"
          />

          {routeLines.map((r, i) => {
            if (!r) return null
            const isCongested = !r.animated
            return (
              <Polyline
                key={r.id || i}
                positions={[r.from, r.to]}
                pathOptions={{
                  color: isCongested ? '#f59e0b' : '#3b82f6',
                  weight: isCongested ? 2.5 : 2,
                  opacity: isCongested ? 0.85 : 0.45,
                  dashArray: isCongested ? '5 5' : undefined,
                }}
              >
                <Tooltip sticky>
                  <div style={{ fontSize: 11, fontWeight: 600 }}>
                    {isCongested ? 'Congested / Delayed' : 'On Schedule'}
                  </div>
                </Tooltip>
              </Polyline>
            )
          })}

          {warehouses.map((wh) => {
            const color = markerColor(wh.data?.utilization || 0, wh.data?.status || 'active')
            return (
              <CircleMarker
                key={wh.id}
                center={[wh.data?.lat || 0, wh.data?.lng || 0]}
                radius={8}
                pathOptions={{
                  fillColor: color,
                  fillOpacity: 0.9,
                  color: isDark ? '#090D16' : '#FFFFFF',
                  weight: 2,
                }}
              >
                <Tooltip permanent direction="top" offset={[0, -10]} opacity={1}>
                  <div style={{ fontSize: 11, fontWeight: 600, color: 'var(--color-text-primary)', whiteSpace: 'nowrap' }}>
                    {wh.data?.label || ''}
                  </div>
                </Tooltip>
                <Popup>
                  <div style={{ minWidth: 160, color: 'var(--color-text-primary)' }}>
                    <div style={{ fontWeight: 600, marginBottom: 6, fontSize: 13 }}>{wh.data?.label || ''}</div>
                    <div style={{ fontSize: 12 }}>City: <b>{wh.data?.city || ''}</b></div>
                    <div style={{ fontSize: 12 }}>Utilization: <b style={{ color }}>{wh.data?.utilization || 0}%</b></div>
                    <div style={{ fontSize: 12 }}>Orders (24h): <b className="tabular-nums">{(wh.data?.orders || 0).toLocaleString('en-IN')}</b></div>
                    <div style={{ fontSize: 12 }}>Status: <b style={{ color, textTransform: 'capitalize' }}>{wh.data?.status || 'Active'}</b></div>
                  </div>
                </Popup>
              </CircleMarker>
            )
          })}

          {hubs.map((h) => (
            <CircleMarker
              key={h.id}
              center={[h.data?.lat || 0, h.data?.lng || 0]}
              radius={5}
              pathOptions={{
                fillColor: '#8b5cf6',
                fillOpacity: 0.9,
                color: isDark ? '#090D16' : '#FFFFFF',
                weight: 1.5,
              }}
            >
              <Tooltip permanent direction="bottom" offset={[0, 8]} opacity={1}>
                <div style={{ fontSize: 10, fontWeight: 500, color: 'var(--color-text-muted)', whiteSpace: 'nowrap' }}>
                  {h.data?.label || ''}
                </div>
              </Tooltip>
              <Popup>
                <div style={{ minWidth: 140, color: 'var(--color-text-primary)' }}>
                  <div style={{ fontWeight: 600, marginBottom: 4, fontSize: 13 }}>{h.data?.label || ''}</div>
                  <div style={{ fontSize: 12 }}>Active Packages: <b className="tabular-nums">{(h.data?.load || 0).toLocaleString('en-IN')}</b></div>
                </div>
              </Popup>
            </CircleMarker>
          ))}
        </MapContainer>
      </div>
    </Panel>
  )
}
