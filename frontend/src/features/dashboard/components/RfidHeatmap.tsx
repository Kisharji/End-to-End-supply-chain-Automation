import { useMemo } from 'react'
import { Panel } from '@/components/common/Panel'
import { RfidHeatmapItem } from '@/types/dashboard'

interface RfidHeatmapProps {
  data?: RfidHeatmapItem[]
}

export function RfidHeatmap({ data }: RfidHeatmapProps) {
  const safeData = Array.isArray(data) ? data : []

  const sortedData = useMemo(() => {
    return [...safeData].sort((a, b) => (b?.total || 0) - (a?.total || 0)).slice(0, 30)
  }, [safeData])

  const maxTotal = useMemo(() => {
    return sortedData.reduce((max, item) => Math.max(max, item?.total || 0), 1)
  }, [sortedData])

  if (!sortedData.length) {
    return (
      <Panel title="RFID Activity Heatmap" subtitle="Top 30 SKUs">
        <div style={{ padding: 20, textAlign: 'center', color: 'var(--color-text-muted)', fontSize: 12 }}>
          Waiting for RFID scan events…
        </div>
      </Panel>
    )
  }

  return (
    <Panel title="RFID Activity Heatmap" subtitle="Top 30 SKUs by scan volume">
      <div
        className="grid gap-2"
        style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(120px, 1fr))' }}
      >
        {sortedData.map((item, idx) => {
          if (!item) return null
          const total = item.total || 0
          const enter = item.enter || 0
          const exit = item.exit || 0
          const sku = item.sku || 'Unknown'
          const name = item.name || 'Unknown Item'

          const intensity = maxTotal > 0 ? Math.max(0.18, total / maxTotal) : 0.18
          const bgColor = item.is_simulation
            ? `rgba(217, 119, 6, ${(intensity * 0.65).toFixed(2)})`
            : `rgba(37, 99, 235, ${(intensity * 0.72).toFixed(2)})`
          const borderColor = item.is_simulation ? 'var(--color-status-warning)' : 'var(--color-border-default)'
          const highFill = intensity > 0.55

          return (
            <div
              key={`${sku}-${idx}`}
              tabIndex={0}
              aria-label={`${name} (${sku}): ${total} total scans, ${enter} in, ${exit} out`}
              className="group relative flex flex-col items-start justify-center p-2.5 rounded-md transition-colors duration-150 focus:outline-none"
              style={{
                background: bgColor,
                border: `1px solid ${borderColor}`,
                minHeight: 56,
              }}
            >
              <div
                className="truncate w-full"
                style={{
                  fontFamily: 'var(--font-mono)',
                  fontSize: 10,
                  fontWeight: 600,
                  color: highFill ? '#FFFFFF' : 'var(--color-text-secondary)',
                }}
                title={name}
              >
                {sku}
              </div>
              <div
                className="tabular-nums mt-0.5"
                style={{
                  fontSize: 16,
                  fontWeight: 700,
                  color: highFill ? '#FFFFFF' : 'var(--color-text-primary)',
                  lineHeight: 1.15,
                }}
              >
                {total.toLocaleString('en-IN')}
              </div>

              {/* Hover + keyboard-focus tooltip */}
              <div
                className="absolute z-20 opacity-0 invisible group-hover:opacity-100 group-hover:visible group-focus:opacity-100 group-focus:visible transition-opacity duration-150"
                style={{
                  bottom: 'calc(100% + 6px)',
                  left: '50%',
                  transform: 'translateX(-50%)',
                  background: 'var(--color-bg-overlay)',
                  border: '1px solid var(--color-border-default)',
                  boxShadow: '0 8px 24px rgba(0, 0, 0, 0.25)',
                  padding: '8px 12px',
                  borderRadius: 6,
                  minWidth: 170,
                  pointerEvents: 'none',
                }}
              >
                <div
                  className="flex items-center justify-between gap-2 pb-1 mb-1.5"
                  style={{
                    fontSize: 11,
                    fontWeight: 600,
                    color: 'var(--color-text-primary)',
                    borderBottom: '1px solid var(--color-border-subtle)',
                  }}
                >
                  <span className="truncate">{item.name}</span>
                  {item.is_simulation && <span className="badge badge-warning" style={{ fontSize: 9, padding: '1px 4px' }}>Sim</span>}
                </div>
                <div className="grid gap-y-1 gap-x-3" style={{ gridTemplateColumns: '1fr auto', fontSize: 11 }}>
                  <span style={{ color: 'var(--color-text-muted)' }}>SKU</span>
                  <span style={{ color: 'var(--color-text-primary)', fontFamily: 'var(--font-mono)' }}>{sku}</span>
                  <span style={{ color: 'var(--color-text-muted)' }}>In (Enter)</span>
                  <span className="tabular-nums font-semibold" style={{ color: 'var(--color-status-ok)' }}>{enter.toLocaleString('en-IN')}</span>
                  <span style={{ color: 'var(--color-text-muted)' }}>Out (Exit)</span>
                  <span className="tabular-nums font-semibold" style={{ color: 'var(--color-status-warning)' }}>{exit.toLocaleString('en-IN')}</span>
                  <span style={{ color: 'var(--color-text-muted)' }}>Total</span>
                  <span className="tabular-nums font-semibold" style={{ color: 'var(--color-text-primary)' }}>{total.toLocaleString('en-IN')}</span>
                </div>
              </div>
            </div>
          )
        })}
      </div>
    </Panel>
  )
}
