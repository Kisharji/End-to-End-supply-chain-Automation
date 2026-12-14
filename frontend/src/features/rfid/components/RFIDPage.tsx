import { useState, useEffect, useRef } from 'react'
import { Activity, Radio, Wifi, Zap, Cpu, Search, Play, Pause } from 'lucide-react'
import { Panel, StatusDot, SeverityBadge, ProgressBar, StatTile } from '@/components/common/Panel'
import { DataTable } from '@/components/common/DataTable'
import type { Column } from '@/components/common/DataTable'
import api from '@/lib/api'

interface RFIDReader {
  id: string
  readerId: string
  zone: string
  status: 'active' | 'warning' | 'offline'
  readsPerMin: number
  lastHeartbeat: string
  signalAvg: number
  warehouse: string
}

interface ESP32Device {
  id: string
  deviceId: string
  ip: string
  firmware: string
  status: 'online' | 'offline' | 'error'
  uptimeHrs: number
  bufferSize: number
  warehouse: string
}

interface RFIDEvent {
  id: number
  ts: string
  tagId: string
  reader: string
  event: string
  zone: string
  rssi: number
  sku: string
  valid: boolean
}

const READERS: RFIDReader[] = [
  { id: '1', readerId: 'RDR-WH-MUM-Z01', zone: 'Z01', status: 'active', readsPerMin: 142, lastHeartbeat: '2s ago', signalAvg: -42, warehouse: 'Mumbai FC' },
  { id: '2', readerId: 'RDR-WH-MUM-Z02', zone: 'Z02', status: 'active', readsPerMin: 98, lastHeartbeat: '3s ago', signalAvg: -38, warehouse: 'Mumbai FC' },
  { id: '3', readerId: 'RDR-WH-DEL-Z01', zone: 'Z01', status: 'active', readsPerMin: 167, lastHeartbeat: '1s ago', signalAvg: -45, warehouse: 'Delhi NCR' },
  { id: '4', readerId: 'RDR-WH-BLR-Z01', zone: 'Z01', status: 'warning', readsPerMin: 37, lastHeartbeat: '12s ago', signalAvg: -71, warehouse: 'Bangalore FC' },
  { id: '5', readerId: 'RDR-WH-BLR-Z02', zone: 'Z02', status: 'active', readsPerMin: 84, lastHeartbeat: '4s ago', signalAvg: -49, warehouse: 'Bangalore FC' },
  { id: '6', readerId: 'RDR-WH-HYD-Z01', zone: 'Z01', status: 'active', readsPerMin: 55, lastHeartbeat: '6s ago', signalAvg: -41, warehouse: 'Hyderabad DC' },
  { id: '7', readerId: 'RDR-WH-CHN-Z01', zone: 'Z01', status: 'offline', readsPerMin: 0, lastHeartbeat: '4m ago', signalAvg: 0, warehouse: 'Chennai Hub' },
]

const ESP32_DEVICES: ESP32Device[] = [
  { id: '1', deviceId: 'ESP32-WH-MUM-01', ip: '192.168.1.42', firmware: '2.4.1', status: 'online', uptimeHrs: 312, bufferSize: 12, warehouse: 'Mumbai FC' },
  { id: '2', deviceId: 'ESP32-WH-MUM-02', ip: '192.168.1.43', firmware: '2.4.1', status: 'online', uptimeHrs: 289, bufferSize: 8, warehouse: 'Mumbai FC' },
  { id: '3', deviceId: 'ESP32-WH-DEL-01', ip: '192.168.2.11', firmware: '2.3.9', status: 'online', uptimeHrs: 540, bufferSize: 3, warehouse: 'Delhi NCR' },
  { id: '4', deviceId: 'ESP32-WH-BLR-01', ip: '192.168.3.21', firmware: '2.4.1', status: 'online', uptimeHrs: 128, bufferSize: 47, warehouse: 'Bangalore FC' },
  { id: '5', deviceId: 'ESP32-WH-HYD-01', ip: '192.168.4.31', firmware: '2.3.7', status: 'online', uptimeHrs: 720, bufferSize: 5, warehouse: 'Hyderabad DC' },
  { id: '6', deviceId: 'ESP32-WH-CHN-01', ip: '192.168.5.10', firmware: '2.4.1', status: 'error', uptimeHrs: 0, bufferSize: 0, warehouse: 'Chennai Hub' },
]

const ZONES = ['Z01', 'Z02', 'Z03', 'Z04', 'Z05']
const SKUS = ['EL-00003', 'FA-00128', 'HK-00042', 'GG-00017', 'SF-00089', 'BK-00055']
const EVENTS = ['tag_read', 'tag_enter', 'tag_exit', 'tag_move']
const READERS_IDS = READERS.map((r) => r.readerId)
let _evtId = 1

function genEvent(): RFIDEvent {
  const rssi = -(Math.floor(Math.random() * 60) + 20)
  const valid = rssi > -70 && Math.random() > 0.02
  return {
    id: _evtId++,
    ts: new Date().toISOString().slice(11, 23),
    tagId: `RFID-${Math.floor(Math.random() * 900000 + 100000)}`,
    reader: READERS_IDS[Math.floor(Math.random() * READERS_IDS.length)],
    event: EVENTS[Math.floor(Math.random() * EVENTS.length)],
    zone: ZONES[Math.floor(Math.random() * ZONES.length)],
    rssi,
    sku: SKUS[Math.floor(Math.random() * SKUS.length)],
    valid,
  }
}

const READER_COLS: Column<RFIDReader>[] = [
  {
    key: 'status',
    header: '',
    width: 36,
    render: (r) => <StatusDot status={r.status === 'active' ? 'ok' : r.status === 'warning' ? 'warning' : 'error'} pulse={r.status === 'active'} />,
  },
  {
    key: 'readerId',
    header: 'Reader ID',
    width: 150,
    render: (r) => <span style={{ fontFamily: 'var(--font-mono)', fontSize: 12, fontWeight: 500 }}>{r.readerId}</span>,
  },
  { key: 'warehouse', header: 'Warehouse', width: 130, render: (r) => <span style={{ color: 'var(--color-text-muted)' }}>{r.warehouse}</span> },
  { key: 'zone', header: 'Zone', width: 65, render: (r) => <span style={{ fontFamily: 'var(--font-mono)', fontWeight: 500 }}>{r.zone}</span> },
  {
    key: 'readsPerMin',
    header: 'Reads/min',
    width: 95,
    align: 'right',
    render: (r) => <span className="tabular-nums font-semibold" style={{ color: r.readsPerMin < 50 ? 'var(--color-status-warning)' : 'var(--color-text-primary)' }}>{r.readsPerMin}</span>,
  },
  {
    key: 'signalAvg',
    header: 'Signal (dBm)',
    width: 105,
    align: 'right',
    render: (r) => (
      <span className="tabular-nums font-medium" style={{ fontFamily: 'var(--font-mono)', color: r.signalAvg < -65 ? 'var(--color-status-warning)' : 'var(--color-status-ok)' }}>
        {r.signalAvg === 0 ? '—' : r.signalAvg}
      </span>
    ),
  },
  { key: 'lastHeartbeat', header: 'Heartbeat', width: 95, render: (r) => <span style={{ color: 'var(--color-text-muted)' }}>{r.lastHeartbeat}</span> },
  {
    key: 'status2',
    header: 'State',
    width: 90,
    render: (r) => <SeverityBadge label={r.status} severity={r.status === 'active' ? 'ok' : r.status === 'warning' ? 'warning' : 'critical'} />,
  },
]

const ESP_COLS: Column<ESP32Device>[] = [
  {
    key: 'status',
    header: '',
    width: 36,
    render: (r) => <StatusDot status={r.status === 'online' ? 'ok' : r.status === 'error' ? 'error' : 'unknown'} pulse={r.status === 'online'} />,
  },
  { key: 'deviceId', header: 'Device ID', width: 150, render: (r) => <span style={{ fontFamily: 'var(--font-mono)', fontWeight: 500 }}>{r.deviceId}</span> },
  { key: 'ip', header: 'IP Address', width: 120, render: (r) => <span style={{ fontFamily: 'var(--font-mono)', color: 'var(--color-text-muted)' }}>{r.ip}</span> },
  { key: 'firmware', header: 'Firmware', width: 90, render: (r) => <span style={{ fontFamily: 'var(--font-mono)' }}>{r.firmware}</span> },
  {
    key: 'uptimeHrs',
    header: 'Uptime',
    width: 90,
    align: 'right',
    render: (r) => <span className="tabular-nums font-medium">{r.uptimeHrs > 0 ? `${r.uptimeHrs}h` : '—'}</span>,
  },
  {
    key: 'bufferSize',
    header: 'Buffer',
    width: 110,
    align: 'right',
    render: (r) => (
      <div className="flex flex-col gap-1">
        <span className="tabular-nums" style={{ fontSize: 11, fontWeight: 500, color: r.bufferSize > 40 ? 'var(--color-status-warning)' : 'var(--color-text-muted)' }}>
          {r.bufferSize} events
        </span>
        <ProgressBar value={r.bufferSize} height={4} />
      </div>
    ),
  },
]

interface HubAnalyticsData {
  hub: string
  in: number
  out: number
}

export default function RFIDPage() {
  const [events, setEvents] = useState<RFIDEvent[]>(() => Array.from({ length: 30 }, genEvent))
  const [paused, setPaused] = useState(false)
  const [tab, setTab] = useState<'analytics' | 'events' | 'readers' | 'devices'>('analytics')
  const [hubAnalytics, setHubAnalytics] = useState<HubAnalyticsData[]>([])
  const logRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (paused) return
    const id = setInterval(() => {
      setEvents((prev) => [genEvent(), ...prev].slice(0, 200))
    }, 800)
    return () => clearInterval(id)
  }, [paused])

  useEffect(() => {
    const fetchHubAnalytics = async () => {
      try {
        const response = await api.get<HubAnalyticsData[]>('/analytics/rfid-hubs')
        setHubAnalytics(response.data || [])
      } catch (error) {
        console.error('Failed to fetch hub analytics:', error)
      }
    }
    fetchHubAnalytics()
    const interval = setInterval(fetchHubAnalytics, 120000)
    return () => clearInterval(interval)
  }, [])

  const online = READERS.filter((r) => r.status === 'active').length
  const warn = READERS.filter((r) => r.status === 'warning').length
  const offline = READERS.filter((r) => r.status === 'offline').length
  const eventsPerMin = READERS.reduce((a, r) => a + r.readsPerMin, 0)

  return (
    <div className="flex flex-col gap-4">
      <div>
        <h1 style={{ fontSize: 18, fontWeight: 600, color: 'var(--color-text-primary)', letterSpacing: '-0.01em' }}>
          RFID / IoT Monitoring
        </h1>
        <p style={{ fontSize: 12, color: 'var(--color-text-muted)', marginTop: 2 }}>
          ESP32 edge devices · Virtual RFID readers · Live event stream
        </p>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        {[
          { label: 'Total Readers', value: `${READERS.length}`, color: undefined, icon: Radio },
          { label: 'Online', value: `${online}`, color: 'var(--color-status-ok)', icon: Wifi },
          { label: 'Warning', value: `${warn}`, color: warn > 0 ? 'var(--color-status-warning)' : undefined, icon: Zap },
          { label: 'Offline', value: `${offline}`, color: offline > 0 ? 'var(--color-status-error)' : undefined, icon: Activity },
          { label: 'ESP32 Devices', value: `${ESP32_DEVICES.length}`, color: undefined, icon: Cpu },
          { label: 'Events/min', value: eventsPerMin.toLocaleString('en-IN'), color: undefined, icon: Search },
        ].map((s) => (
          <StatTile key={s.label} label={s.label} value={s.value} color={s.color} icon={s.icon} />
        ))}
      </div>

      <div className="panel" style={{ padding: 0 }}>
        <div className="tab-bar" role="tablist" aria-label="RFID monitoring views">
          {(['analytics', 'events', 'readers', 'devices'] as const).map((t) => (
            <button
              key={t}
              type="button"
              role="tab"
              aria-selected={tab === t}
              onClick={() => setTab(t)}
              className={`tab-item ${tab === t ? 'active' : ''}`}
            >
              {t === 'events' ? 'Live Event Stream' : t === 'readers' ? 'RFID Readers' : t === 'devices' ? 'ESP32 Devices' : 'Hub Analytics'}
            </button>
          ))}
          {tab === 'events' && (
            <div className="ml-auto flex items-center py-1">
              <button
                type="button"
                className="btn btn-ghost"
                style={{ fontSize: 12, padding: '4px 10px', minHeight: 28 }}
                onClick={() => setPaused((p) => !p)}
                aria-pressed={paused}
              >
                {paused ? <Play size={12} aria-hidden="true" /> : <Pause size={12} aria-hidden="true" />}
                {paused ? 'Resume Stream' : 'Pause Stream'}
              </button>
            </div>
          )}
        </div>

        {tab === 'analytics' && (
          <div className="p-4">
            <h2 className="mb-3" style={{ fontSize: 13, fontWeight: 600, color: 'var(--color-text-primary)' }}>
              RFID Stock Movement per Hub
            </h2>
            <div className="data-table-container">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Hub / Warehouse</th>
                    <th style={{ textAlign: 'right' }}>Stock IN (tag_enter)</th>
                    <th style={{ textAlign: 'right' }}>Stock OUT (tag_exit)</th>
                  </tr>
                </thead>
                <tbody>
                  {hubAnalytics.length === 0 ? (
                    <tr>
                      <td colSpan={3} style={{ textAlign: 'center', color: 'var(--color-text-muted)', padding: '28px' }}>
                        No RFID movement data found. Waiting for simulator events…
                      </td>
                    </tr>
                  ) : (
                    hubAnalytics.map((h, i) => (
                      <tr key={i}>
                        <td><span style={{ fontWeight: 500 }}>{h.hub}</span></td>
                        <td className="tabular-nums" style={{ textAlign: 'right', color: 'var(--color-status-ok)', fontWeight: 600 }}>+{h.in}</td>
                        <td className="tabular-nums" style={{ textAlign: 'right', color: 'var(--color-status-warning)', fontWeight: 600 }}>-{h.out}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {tab === 'events' && (
          <div ref={logRef} className="data-table-container" style={{ maxHeight: 560, overflowY: 'auto' }}>
            <table className="data-table">
              <thead style={{ position: 'sticky', top: 0, zIndex: 1 }}>
                <tr>
                  <th style={{ width: 110 }}>Timestamp</th>
                  <th style={{ width: 140 }}>Tag ID</th>
                  <th>Reader</th>
                  <th style={{ width: 95 }}>Event</th>
                  <th style={{ width: 65 }}>Zone</th>
                  <th style={{ width: 95 }}>SKU</th>
                  <th style={{ width: 95, textAlign: 'right' }}>RSSI (dBm)</th>
                  <th style={{ width: 80 }}>Valid</th>
                </tr>
              </thead>
              <tbody>
                {events.map((e) => (
                  <tr key={e.id}>
                    <td><span style={{ fontFamily: 'var(--font-mono)', color: 'var(--color-text-muted)' }}>{e.ts}</span></td>
                    <td><span style={{ fontFamily: 'var(--font-mono)', fontWeight: 500 }}>{e.tagId}</span></td>
                    <td><span style={{ fontFamily: 'var(--font-mono)', fontSize: 11, color: 'var(--color-text-muted)' }}>{e.reader}</span></td>
                    <td><span style={{ fontWeight: 500, color: 'var(--color-accent-blue)' }}>{e.event}</span></td>
                    <td style={{ fontFamily: 'var(--font-mono)', fontWeight: 500 }}>{e.zone}</td>
                    <td><span style={{ fontFamily: 'var(--font-mono)' }}>{e.sku}</span></td>
                    <td className="tabular-nums" style={{ textAlign: 'right' }}>
                      <span style={{ fontFamily: 'var(--font-mono)', fontWeight: 500, color: e.rssi < -65 ? 'var(--color-status-warning)' : 'var(--color-status-ok)' }}>
                        {e.rssi}
                      </span>
                    </td>
                    <td>
                      <SeverityBadge label={e.valid ? 'valid' : 'invalid'} severity={e.valid ? 'ok' : 'critical'} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {tab === 'readers' && (
          <DataTable columns={READER_COLS} rows={READERS} keyField="id" stickyHeader maxHeight={560} />
        )}

        {tab === 'devices' && (
          <DataTable columns={ESP_COLS} rows={ESP32_DEVICES} keyField="id" stickyHeader maxHeight={560} />
        )}
      </div>
    </div>
  )
}
