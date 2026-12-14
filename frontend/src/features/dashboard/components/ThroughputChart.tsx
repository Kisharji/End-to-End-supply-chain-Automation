import { useMemo, useState } from 'react'
import ReactECharts from 'echarts-for-react'
import { Panel } from '@/components/common/Panel'
import { useTheme } from '@/hooks/useTheme'

function generateHours(count: number): string[] {
  const out: string[] = []
  const now = new Date()
  for (let i = count - 1; i >= 0; i--) {
    const d = new Date(now.getTime() - i * 3600_000)
    out.push(`${d.getHours().toString().padStart(2, '0')}:00`)
  }
  return out
}

function deterministicSeries(base: number, count: number, amplitude: number, phase: number): number[] {
  const arr: number[] = []
  for (let i = 0; i < count; i++) {
    const wave = Math.sin((i + phase) * 0.55) * amplitude + Math.cos((i + phase) * 0.25) * (amplitude * 0.4)
    arr.push(Math.max(0, Math.round(base + wave)))
  }
  return arr
}

interface Props { timeRange: string }

export function ThroughputChart({ timeRange }: Props) {
  const { isDark } = useTheme()
  const [warehouse, setWarehouse] = useState('All warehouses')
  const hours = timeRange.includes('1h') ? 12 : timeRange.includes('6h') ? 24 : timeRange.includes('7d') ? 48 : 24
  const labels = useMemo(() => generateHours(hours), [hours])

  const scale = warehouse === 'All warehouses' ? 1 : warehouse === 'Mumbai' ? 0.34 : warehouse === 'Delhi NCR' ? 0.29 : 0.22

  const option = useMemo(() => {
    const axisLabelColor = isDark ? '#94A3B8' : '#475569'
    const axisLineColor = isDark ? 'rgba(148, 163, 184, 0.16)' : '#CBD5E1'
    const splitLineColor = isDark ? 'rgba(148, 163, 184, 0.08)' : '#E2E8F0'
    const textColor = isDark ? '#F8FAFC' : '#0F172A'

    return {
      backgroundColor: 'transparent',
      animation: true,
      animationDuration: 250,
      grid: { top: 34, right: 16, bottom: 24, left: 48, containLabel: false },
      tooltip: {
        trigger: 'axis',
        className: 'echarts-tooltip-override',
        textStyle: { color: textColor, fontSize: 12, fontWeight: 500 },
        axisPointer: { type: 'line', lineStyle: { color: axisLineColor } },
        backgroundColor: 'transparent',
        borderColor: 'transparent',
        padding: 0,
      },
      legend: {
        top: 0,
        right: 0,
        textStyle: { color: axisLabelColor, fontSize: 12, fontWeight: 500 },
        itemWidth: 10,
        itemHeight: 10,
        icon: 'circle',
      },
      xAxis: {
        type: 'category',
        data: labels,
        axisLine: { lineStyle: { color: axisLineColor } },
        axisTick: { show: false },
        axisLabel: { color: axisLabelColor, fontSize: 11, interval: Math.floor(labels.length / 6) },
        splitLine: { show: false },
      },
      yAxis: {
        type: 'value',
        splitLine: { lineStyle: { color: splitLineColor, type: 'dashed' } },
        axisLabel: { color: axisLabelColor, fontSize: 11 },
        axisLine: { show: false },
        axisTick: { show: false },
      },
      series: [
        {
          name: 'Orders',
          type: 'line',
          data: deterministicSeries(Math.round(1200 * scale), hours, Math.round(210 * scale), 1),
          smooth: true,
          lineStyle: { color: '#3b82f6', width: 2 },
          itemStyle: { color: '#3b82f6' },
          symbol: 'none',
          areaStyle: { color: 'rgba(59, 130, 246, 0.12)' },
        },
        {
          name: 'Shipments',
          type: 'line',
          data: deterministicSeries(Math.round(920 * scale), hours, Math.round(160 * scale), 3),
          smooth: true,
          lineStyle: { color: '#10b981', width: 2 },
          itemStyle: { color: '#10b981' },
          symbol: 'none',
          areaStyle: { color: 'rgba(16, 185, 129, 0.10)' },
        },
        {
          name: 'RFID Events',
          type: 'bar',
          data: deterministicSeries(Math.round(420 * scale), hours, Math.round(90 * scale), 5),
          barMaxWidth: 6,
          itemStyle: { color: isDark ? 'rgba(148, 163, 184, 0.28)' : 'rgba(71, 85, 105, 0.22)', borderRadius: [3, 3, 0, 0] },
        },
      ],
    }
  }, [labels, hours, scale, isDark])

  return (
    <Panel
      title="Operational Throughput"
      subtitle={`${timeRange} · ${warehouse}`}
      actions={
        <select
          aria-label="Filter throughput by warehouse"
          value={warehouse}
          onChange={(e) => setWarehouse(e.target.value)}
          className="control-select"
          style={{ width: 'auto', padding: '4px 10px', fontSize: 12 }}
        >
          <option>All warehouses</option>
          <option>Mumbai</option>
          <option>Delhi NCR</option>
          <option>Bangalore</option>
        </select>
      }
    >
      <ReactECharts option={option} style={{ height: 260 }} />
    </Panel>
  )
}
