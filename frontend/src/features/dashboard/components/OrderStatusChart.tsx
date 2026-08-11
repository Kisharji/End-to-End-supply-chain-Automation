import { useMemo } from 'react'
import ReactECharts from 'echarts-for-react'
import { Panel } from '@/components/common/Panel'

const DATA = [
  { name: 'Delivered',   value: 35890, color: '#10b981' }, // Emerald 500
  { name: 'In Transit',  value: 4667,  color: '#3b82f6' }, // Blue 500
  { name: 'Processing',  value: 3690,  color: '#8b5cf6' }, // Violet 500
  { name: 'Pending',     value: 1240,  color: '#f59e0b' }, // Amber 500
  { name: 'Cancelled',   value: 420,   color: '#ef4444' }, // Red 500
  { name: 'Returned',    value: 425,   color: '#71717a' }, // Zinc 500
]

const TOTAL = DATA.reduce((a, b) => a + b.value, 0)

export function OrderStatusChart({ distribution }: { distribution?: Record<string, number> }) {
  const chartData = useMemo(() => {
    if (!distribution) return DATA
    return DATA.map(d => ({ ...d, value: distribution[d.name] ?? d.value }))
  }, [distribution])

  const total = useMemo(() => chartData.reduce((a, b) => a + b.value, 0), [chartData])

  const option = useMemo(() => ({
    backgroundColor: 'transparent',
    animation: true,
    animationDuration: 300,
    animationEasing: 'cubicOut',
    tooltip: {
      trigger: 'item',
      className: 'echarts-tooltip-override',
      textStyle: { color: '#fafafa', fontSize: 12, fontWeight: 500 },
      backgroundColor: 'transparent',
      borderColor: 'transparent',
      padding: 0,
      formatter: (p: any) => `${p.name}: <b>${p.value.toLocaleString('en-IN')}</b> (${p.percent}%)`,
    },
    series: [{
      type: 'pie',
      radius: ['58%', '78%'],
      center: ['35%', '50%'],
      itemStyle: { borderColor: 'var(--color-bg-primary)', borderWidth: 3, borderRadius: 6 },
      label: { show: false },
      emphasis: {
        itemStyle: { shadowBlur: 12, shadowColor: 'rgba(0,0,0,0.5)' },
        scale: true,
        scaleSize: 4
      },
      data: chartData.map((d) => ({ name: d.name, value: d.value, itemStyle: { color: d.color } })),
    }],
    legend: {
      orient: 'vertical',
      right: 0,
      top: 'middle',
      textStyle: { color: '#a1a1aa', fontSize: 12, fontWeight: 500 },
      itemWidth: 12,
      itemHeight: 12,
      icon: 'circle',
      itemGap: 14,
      formatter: (name: string) => {
        const item = chartData.find((d) => d.name === name)
        const pct = item && total > 0 ? ((item.value / total) * 100).toFixed(1) : '0'
        return `{name|${name}}  {val|${pct}%}`
      },
      rich: {
        name: { color: '#a1a1aa', fontSize: 12, width: 80 },
        val: { color: '#fafafa', fontSize: 12, fontWeight: 600, fontVariantNumeric: 'tabular-nums' },
      },
    },
  }), [chartData, total])

  return (
    <Panel title="Order Status" subtitle={`${total.toLocaleString('en-IN')} total orders`} style={{ height: '100%' }}>
      <div style={{ position: 'relative', marginTop: 'var(--space-2)' }}>
        <ReactECharts option={option} style={{ height: 240 }} />
        {/* Center total */}
        <div style={{ position: 'absolute', left: '35%', top: '50%', transform: 'translate(-50%, -50%)', textAlign: 'center', pointerEvents: 'none' }}>
          <div style={{ fontSize: 24, fontWeight: 600, color: 'var(--color-text-primary)', fontVariantNumeric: 'tabular-nums', letterSpacing: '-0.02em', lineHeight: 1.1 }}>
            {(total > 1000 ? (total / 1000).toFixed(1) + 'K' : total)}
          </div>
          <div style={{ fontSize: 11, color: 'var(--color-text-muted)', marginTop: 2, fontWeight: 500 }}>Total</div>
        </div>
      </div>
    </Panel>
  )
}
