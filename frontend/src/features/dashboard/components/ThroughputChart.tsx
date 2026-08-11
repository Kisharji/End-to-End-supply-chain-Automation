import { useMemo } from 'react'
import ReactECharts from 'echarts-for-react'
import { Panel } from '@/components/common/Panel'

function generateHours(count: number): string[] {
  const out: string[] = []
  const now = new Date()
  for (let i = count - 1; i >= 0; i--) {
    const d = new Date(now.getTime() - i * 3600_000)
    out.push(`${d.getHours().toString().padStart(2, '0')}:00`)
  }
  return out
}

function randSeries(base: number, count: number, noise: number): number[] {
  const arr: number[] = []
  let v = base
  for (let i = 0; i < count; i++) {
    v = Math.max(0, v + (Math.random() - 0.48) * noise)
    arr.push(Math.round(v))
  }
  return arr
}

interface Props { timeRange: string }

export function ThroughputChart({ timeRange }: Props) {
  const hours = timeRange.includes('1h') ? 12 : timeRange.includes('6h') ? 24 : timeRange.includes('7d') ? 48 : 24
  const labels = generateHours(hours)

  const option = useMemo(() => ({
    backgroundColor: 'transparent',
    animation: true,
    animationDuration: 300,
    animationEasing: 'cubicOut',
    grid: { top: 32, right: 16, bottom: 24, left: 48, containLabel: false },
    tooltip: {
      trigger: 'axis',
      className: 'echarts-tooltip-override',
      textStyle: { color: '#fafafa', fontSize: 12, fontWeight: 500 },
      axisPointer: { type: 'line', lineStyle: { color: 'rgba(255,255,255,0.1)' } },
      backgroundColor: 'transparent',
      borderColor: 'transparent',
      padding: 0
    },
    legend: {
      top: 0,
      right: 0,
      textStyle: { color: '#a1a1aa', fontSize: 12, fontWeight: 500 },
      itemWidth: 12,
      itemHeight: 12,
      icon: 'circle',
    },
    xAxis: {
      type: 'category',
      data: labels,
      axisLine: { lineStyle: { color: 'rgba(255,255,255,0.08)' } },
      axisTick: { show: false },
      axisLabel: { color: '#71717a', fontSize: 11, interval: Math.floor(labels.length / 6) },
      splitLine: { show: false },
    },
    yAxis: {
      type: 'value',
      splitLine: { lineStyle: { color: 'rgba(255,255,255,0.04)', type: 'dashed' } },
      axisLabel: { color: '#71717a', fontSize: 11 },
      axisLine: { show: false },
      axisTick: { show: false },
    },
    series: [
      {
        name: 'Orders',
        type: 'line',
        data: randSeries(1200, hours, 250),
        smooth: true,
        lineStyle: { color: '#3b82f6', width: 2.5 },
        itemStyle: { color: '#3b82f6' },
        symbol: 'none',
        areaStyle: {
          color: {
            type: 'linear', x: 0, y: 0, x2: 0, y2: 1,
            colorStops: [{ offset: 0, color: 'rgba(59, 130, 246, 0.25)' }, { offset: 1, color: 'rgba(59, 130, 246, 0)' }]
          }
        },
      },
      {
        name: 'Shipments',
        type: 'line',
        data: randSeries(900, hours, 180),
        smooth: true,
        lineStyle: { color: '#10b981', width: 2.5 },
        itemStyle: { color: '#10b981' },
        symbol: 'none',
        areaStyle: {
          color: {
            type: 'linear', x: 0, y: 0, x2: 0, y2: 1,
            colorStops: [{ offset: 0, color: 'rgba(16, 185, 129, 0.25)' }, { offset: 1, color: 'rgba(16, 185, 129, 0)' }]
          }
        },
      },
      {
        name: 'RFID Events',
        type: 'bar',
        data: randSeries(400, hours, 100),
        barMaxWidth: 6,
        itemStyle: { color: 'rgba(161, 161, 170, 0.3)', borderRadius: [4, 4, 0, 0] },
      },
    ],
  }), [labels.join()])

  return (
    <Panel
      title="Operational Throughput"
      subtitle={timeRange}
      actions={
        <select 
          style={{ 
            fontSize: 12, 
            fontWeight: 500,
            background: 'var(--color-bg-secondary)', 
            border: '1px solid var(--color-border-default)', 
            color: 'var(--color-text-secondary)', 
            borderRadius: 6, 
            padding: '4px 8px', 
            outline: 'none',
            cursor: 'pointer'
          }}
        >
          <option>All warehouses</option>
          <option>Mumbai</option>
          <option>Delhi NCR</option>
          <option>Bangalore</option>
        </select>
      }
    >
      <div style={{ marginTop: '16px' }}>
        <ReactECharts option={option} style={{ height: 260 }} />
      </div>
    </Panel>
  )
}
