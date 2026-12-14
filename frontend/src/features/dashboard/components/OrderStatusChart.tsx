import { useMemo } from 'react'
import ReactECharts from 'echarts-for-react'
import { Panel } from '@/components/common/Panel'
import { useTheme } from '@/hooks/useTheme'

const DATA = [
  { name: 'Delivered',  value: 35890, color: '#10b981' },
  { name: 'In Transit', value: 4667,  color: '#3b82f6' },
  { name: 'Processing', value: 3690,  color: '#8b5cf6' },
  { name: 'Pending',    value: 1240,  color: '#f59e0b' },
  { name: 'Cancelled',  value: 420,   color: '#ef4444' },
  { name: 'Returned',   value: 425,   color: '#64748b' },
]

export function OrderStatusChart({ distribution }: { distribution?: Record<string, number> }) {
  const { isDark } = useTheme()

  const chartData = useMemo(() => {
    if (!distribution) return DATA
    return DATA.map((d) => ({ ...d, value: distribution[d.name] ?? d.value }))
  }, [distribution])

  const total = useMemo(() => chartData.reduce((a, b) => a + b.value, 0), [chartData])

  const option = useMemo(() => {
    const surfaceColor = isDark ? '#101622' : '#FFFFFF'
    const textPrimary = isDark ? '#F8FAFC' : '#0F172A'
    const textSecondary = isDark ? '#94A3B8' : '#475569'

    return {
      backgroundColor: 'transparent',
      animation: true,
      animationDuration: 250,
      tooltip: {
        trigger: 'item',
        className: 'echarts-tooltip-override',
        textStyle: { color: textPrimary, fontSize: 12, fontWeight: 500 },
        backgroundColor: 'transparent',
        borderColor: 'transparent',
        padding: 0,
        formatter: (p: any) => `${p.name}: <b>${p.value.toLocaleString('en-IN')}</b> (${p.percent}%)`,
      },
      series: [{
        type: 'pie',
        radius: ['58%', '78%'],
        center: ['33%', '50%'],
        itemStyle: { borderColor: surfaceColor, borderWidth: 2, borderRadius: 4 },
        label: { show: false },
        emphasis: { scale: true, scaleSize: 3 },
        data: chartData.map((d) => ({ name: d.name, value: d.value, itemStyle: { color: d.color } })),
      }],
      legend: {
        orient: 'vertical',
        right: 0,
        top: 'middle',
        itemWidth: 10,
        itemHeight: 10,
        icon: 'circle',
        itemGap: 12,
        formatter: (name: string) => {
          const item = chartData.find((d) => d.name === name)
          const pct = item && total > 0 ? ((item.value / total) * 100).toFixed(1) : '0'
          return `{name|${name}}  {val|${pct}%}`
        },
        rich: {
          name: { color: textSecondary, fontSize: 12, width: 76 },
          val: { color: textPrimary, fontSize: 12, fontWeight: 600 },
        },
      },
    }
  }, [chartData, total, isDark])

  return (
    <Panel title="Order Status" subtitle={`${total.toLocaleString('en-IN')} total orders`} style={{ height: '100%' }}>
      <div style={{ position: 'relative' }}>
        <ReactECharts option={option} style={{ height: 240 }} />
        <div style={{ position: 'absolute', left: '33%', top: '50%', transform: 'translate(-50%, -50%)', textAlign: 'center', pointerEvents: 'none' }}>
          <div className="tabular-nums" style={{ fontSize: 22, fontWeight: 700, color: 'var(--color-text-primary)', lineHeight: 1.1 }}>
            {total > 1000 ? `${(total / 1000).toFixed(1)}K` : total}
          </div>
          <div style={{ fontSize: 11, color: 'var(--color-text-muted)', marginTop: 2, fontWeight: 500 }}>Total</div>
        </div>
      </div>
    </Panel>
  )
}
