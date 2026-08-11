import React, { useMemo } from 'react'
import { Panel } from '@/components/common/Panel'
import { RfidHeatmapItem } from '@/types/dashboard'

interface RfidHeatmapProps {
  data?: RfidHeatmapItem[]
}

export function RfidHeatmap({ data }: RfidHeatmapProps) {
  // Ensure data is an array
  const safeData = Array.isArray(data) ? data : []
  
  // Sort data descending by total events, though backend should have done this
  const sortedData = useMemo(() => {
    return [...safeData].sort((a, b) => (b?.total || 0) - (a?.total || 0)).slice(0, 30)
  }, [safeData])

  // Find max value to normalize the heat scale
  const maxTotal = useMemo(() => {
    return sortedData.reduce((max, item) => Math.max(max, item?.total || 0), 1)
  }, [sortedData])

  if (!sortedData.length) {
    return (
      <Panel title="RFID Activity Heatmap (Top 30 Items)">
        <div style={{ padding: 20, textAlign: 'center', color: 'var(--color-text-muted)', fontSize: 12 }}>
          Waiting for RFID scan events...
        </div>
      </Panel>
    )
  }

  // Calculate grid layout - 6 columns x 5 rows for 30 items
  return (
    <Panel title="RFID Activity Heatmap (Top 30 Items)">
      <div 
        style={{ 
          display: 'grid', 
          gridTemplateColumns: 'repeat(auto-fit, minmax(120px, 1fr))', 
          gap: 6,
          padding: '4px 0'
        }}
      >
        {sortedData.map((item, idx) => {
          if (!item) return null;
          const total = item.total || 0;
          const enter = item.enter || 0;
          const exit = item.exit || 0;
          const sku = item.sku || 'Unknown';
          const name = item.name || 'Unknown Item';
          
          // Calculate an intensity value (0.15 to 1.0) so even low values are slightly visible
          const intensity = maxTotal > 0 ? Math.max(0.15, total / maxTotal) : 0.15;
          // Use a rich blue scale for normal, and a vibrant magenta/purple for simulated data
          const hue = item.is_simulation ? 280 : 212;
          const bgColor = `hsla(${hue}, 100%, 60%, ${intensity})`;
          const borderColor = item.is_simulation ? 'var(--color-status-warning)' : 'var(--color-border-subtle)';

          return (
            <div
              key={sku + idx}
              className={`group relative flex flex-col items-start justify-center p-2 rounded cursor-default transition-all duration-200 fade-up ${item.is_simulation ? 'animate-pulse' : ''}`}
              style={{
                background: bgColor,
                border: `1px solid ${borderColor}`,
                animationDelay: `${idx * 15}ms`, // Micro-animation stagger
                minHeight: 54
              }}
            >
              <div 
                style={{ 
                  fontSize: 10, 
                  fontWeight: 600, 
                  color: intensity > 0.5 ? '#fff' : 'var(--color-text-primary)',
                  whiteSpace: 'nowrap',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  width: '100%'
                }}
                title={name}
              >
                {sku}
              </div>
              <div 
                style={{ 
                  fontSize: 16, 
                  fontWeight: 700, 
                  color: intensity > 0.5 ? '#fff' : 'var(--color-text-primary)',
                  fontVariantNumeric: 'tabular-nums',
                  lineHeight: 1.1,
                  marginTop: 2
                }}
              >
                {total.toLocaleString()}
              </div>

              {/* Custom Tooltip */}
              <div 
                className="absolute z-10 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-opacity duration-200"
                style={{
                  bottom: 'calc(100% + 5px)',
                  left: '50%',
                  transform: 'translateX(-50%)',
                  background: 'var(--color-bg-overlay)',
                  border: '1px solid var(--color-border-default)',
                  boxShadow: '0 4px 12px rgba(0,0,0,0.4)',
                  padding: '8px 12px',
                  borderRadius: 4,
                  minWidth: 160,
                  pointerEvents: 'none'
                }}
              >
                <div style={{ fontSize: 11, fontWeight: 600, color: 'var(--color-text-primary)', marginBottom: 4, paddingBottom: 4, borderBottom: '1px solid var(--color-border-subtle)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span>{item.name}</span>
                  {item.is_simulation && (
                    <span style={{ fontSize: 9, background: 'var(--color-status-warning)', color: '#000', padding: '2px 4px', borderRadius: 2, textTransform: 'uppercase' }}>Simulated</span>
                  )}
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr auto', gap: '4px 12px', fontSize: 11 }}>
                  <span style={{ color: 'var(--color-text-muted)' }}>SKU:</span>
                  <span style={{ color: 'var(--color-text-primary)', fontFamily: 'var(--font-mono)' }}>{sku}</span>
                  
                  <span style={{ color: 'var(--color-text-muted)' }}>In (Enter):</span>
                  <span style={{ color: 'var(--color-status-ok)', fontWeight: 600 }}>{enter.toLocaleString()}</span>
                  
                  <span style={{ color: 'var(--color-text-muted)' }}>Out (Exit):</span>
                  <span style={{ color: 'var(--color-status-warning)', fontWeight: 600 }}>{exit.toLocaleString()}</span>
                  
                  <span style={{ color: 'var(--color-text-muted)' }}>Total:</span>
                  <span style={{ color: 'var(--color-text-primary)', fontWeight: 600 }}>{total.toLocaleString()}</span>
                </div>
              </div>
            </div>
          )
        })}
      </div>
    </Panel>
  )
}
