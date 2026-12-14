import { useEffect, useState, useRef } from 'react'
import { Play, Pause } from 'lucide-react'
import { Panel } from '@/components/common/Panel'

interface LogLine {
  id: number
  ts: string
  level: 'INFO' | 'WARN' | 'ERR'
  msg: string
  device: string
}

const DEVICES = ['ESP32-WH-MUM-01', 'ESP32-WH-BLR-02', 'ESP32-WH-DEL-01', 'ESP32-WH-HYD-01', 'ESP32-WH-CHN-02']
const SKUS = ['EL-00003', 'FA-00128', 'HK-00042', 'GG-00017', 'SF-00089', 'BK-00055', 'BP-00033']
const EVENTS = ['tag_read', 'tag_enter', 'tag_exit', 'tag_move']
const ZONES = ['Z01', 'Z02', 'Z03', 'Z04', 'Z05', 'Z06']

let _id = 1

function genLog(): LogLine {
  const ts = new Date().toISOString().slice(11, 19)
  const device = DEVICES[Math.floor(Math.random() * DEVICES.length)]
  const sku = SKUS[Math.floor(Math.random() * SKUS.length)]
  const event = EVENTS[Math.floor(Math.random() * EVENTS.length)]
  const zone = ZONES[Math.floor(Math.random() * ZONES.length)]
  const rssi = -(Math.floor(Math.random() * 60) + 20)
  const level = rssi < -65 ? 'WARN' : Math.random() < 0.02 ? 'ERR' : 'INFO'
  const msg = level === 'ERR'
    ? `RFID read fail — tag unresponsive in ${zone}`
    : `${event} SKU=${sku} zone=${zone} rssi=${rssi}dBm`

  return { id: _id++, ts, level, msg, device }
}

const LEVEL_COLOR: Record<string, string> = {
  INFO: 'var(--color-status-info)',
  WARN: 'var(--color-status-warning)',
  ERR: 'var(--color-status-error)',
}

export function RfidLogFeed() {
  const [lines, setLines] = useState<LogLine[]>(() => Array.from({ length: 20 }, genLog))
  const [paused, setPaused] = useState(false)
  const containerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (paused) return
    const interval = setInterval(() => {
      setLines((prev) => [genLog(), ...prev].slice(0, 80))
    }, 1200)
    return () => clearInterval(interval)
  }, [paused])

  useEffect(() => {
    if (containerRef.current && !paused) {
      containerRef.current.scrollTop = 0
    }
  }, [lines, paused])

  return (
    <Panel
      title="RFID Live Feed"
      subtitle="ESP32 telemetry"
      noPad
      actions={
        <button
          type="button"
          className="btn btn-ghost"
          style={{ fontSize: 11, padding: '2px 8px', minHeight: 26 }}
          onClick={() => setPaused((p) => !p)}
          aria-pressed={paused}
        >
          {paused ? <Play size={11} aria-hidden="true" /> : <Pause size={11} aria-hidden="true" />}
          {paused ? 'Resume' : 'Pause'}
        </button>
      }
    >
      <div ref={containerRef} style={{ maxHeight: 260, overflowY: 'auto' }}>
        {lines.map((line) => (
          <div key={line.id} className="log-line">
            <span className="log-ts">{line.ts}</span>
            <span className="log-lvl" style={{ color: LEVEL_COLOR[line.level] }}>{line.level}</span>
            <span className="log-msg">{line.msg}</span>
          </div>
        ))}
      </div>
      <div
        style={{
          padding: '6px 12px',
          fontSize: 10,
          color: 'var(--color-text-muted)',
          fontFamily: 'var(--font-mono)',
          borderTop: '1px solid var(--color-border-subtle)',
          background: 'var(--color-bg-secondary)',
        }}
      >
        {paused ? 'PAUSED' : 'LIVE · updating every 1.2s'}
      </div>
    </Panel>
  )
}
