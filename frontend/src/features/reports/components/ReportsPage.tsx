import { useMemo } from 'react'
import ReactECharts from 'echarts-for-react'
import { Panel, StatTile, SeverityBadge } from '@/components/common/Panel'
import { useTheme } from '@/hooks/useTheme'

function deterministicKPI(base: number, amplitude: number, days: number, phase: number) {
  const arr: number[] = []
  for (let i = 0; i < days; i++) {
    const val = Math.min(100, Math.max(80, base + Math.sin((i + phase) * 0.45) * amplitude))
    arr.push(Math.round(val * 10) / 10)
  }
  return arr
}

const DAYS_30 = Array.from({ length: 30 }, (_, i) => {
  const d = new Date()
  d.setDate(d.getDate() - (29 - i))
  return `${d.getDate()}/${d.getMonth() + 1}`
})

const FILL_RATE = deterministicKPI(97.2, 1.4, 30, 0)
const OTD_RATE = deterministicKPI(93.4, 2.1, 30, 2)
const ACCURACY = deterministicKPI(98.5, 0.8, 30, 4)

const INCIDENTS = [
  { id: 'INC-0001', type: 'demand_spike', severity: 'high', warehouse: 'Mumbai FC', started: '2024-06-15', resolved: '2024-06-16', cost: '₹2.1L', simulated: true },
  { id: 'INC-0002', type: 'supplier_delay', severity: 'high', warehouse: 'Delhi NCR', started: '2024-06-10', resolved: '2024-06-12', cost: '₹4.8L', simulated: true },
  { id: 'INC-0003', type: 'rfid_failure', severity: 'medium', warehouse: 'Bangalore FC', started: '2024-06-08', resolved: '2024-06-08', cost: '₹0.3L', simulated: true },
  { id: 'INC-0004', type: 'truck_breakdown', severity: 'medium', warehouse: 'Chennai Hub', started: '2024-06-05', resolved: '2024-06-06', cost: '₹0.8L', simulated: true },
  { id: 'INC-0005', type: 'route_closure', severity: 'medium', warehouse: 'All', started: '2024-06-01', resolved: '2024-06-03', cost: '₹1.4L', simulated: true },
]

export default function ReportsPage() {
  const { isDark } = useTheme()

  const kpiChartOption = useMemo(() => {
    const axisLabelColor = isDark ? '#94A3B8' : '#475569'
    const axisLineColor = isDark ? 'rgba(148, 163, 184, 0.16)' : '#CBD5E1'
    const splitLineColor = isDark ? 'rgba(148, 163, 184, 0.08)' : '#E2E8F0'
    const textPrimary = isDark ? '#F8FAFC' : '#0F172A'

    const series = [
      { name: 'Fill Rate', data: FILL_RATE, color: '#10b981' },
      { name: 'On-Time Del.', data: OTD_RATE, color: '#3b82f6' },
      { name: 'Order Accuracy', data: ACCURACY, color: '#8b5cf6' },
    ]

    return {
      backgroundColor: 'transparent',
      animation: false,
      grid: { top: 34, right: 16, bottom: 28, left: 46 },
      tooltip: {
        trigger: 'axis',
        className: 'echarts-tooltip-override',
        textStyle: { color: textPrimary, fontSize: 12 },
        backgroundColor: 'transparent',
        borderColor: 'transparent',
        padding: 0,
      },
      legend: {
        top: 0,
        right: 0,
        textStyle: { color: axisLabelColor, fontSize: 12 },
        itemWidth: 10,
        itemHeight: 10,
        icon: 'circle',
      },
      xAxis: {
        type: 'category',
        data: DAYS_30,
        axisLabel: { color: axisLabelColor, fontSize: 10, interval: 5 },
        axisLine: { lineStyle: { color: axisLineColor } },
        axisTick: { show: false },
        splitLine: { show: false },
      },
      yAxis: {
        type: 'value',
        min: 80,
        max: 100,
        splitLine: { lineStyle: { color: splitLineColor, type: 'dashed' } },
        axisLabel: { color: axisLabelColor, fontSize: 10, formatter: '{value}%' },
        axisLine: { show: false },
        axisTick: { show: false },
      },
      series: series.map((s) => ({
        name: s.name,
        type: 'line',
        data: s.data,
        smooth: true,
        lineStyle: { color: s.color, width: 2 },
        itemStyle: { color: s.color },
        symbol: 'none',
        areaStyle: { color: `${s.color}18` },
      })),
    }
  }, [isDark])

  return (
    <div className="flex flex-col gap-4">
      <div>
        <h1 style={{ fontSize: 18, fontWeight: 600, color: 'var(--color-text-primary)', letterSpacing: '-0.01em' }}>
          Reports &amp; Analytics
        </h1>
        <p style={{ fontSize: 12, color: 'var(--color-text-muted)', marginTop: 2 }}>
          30-day KPI trends · Incident history · Network performance
        </p>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        {[
          { label: 'Fill Rate (30d avg)', value: `${(FILL_RATE.reduce((a, b) => a + b, 0) / 30).toFixed(1)}%`, color: 'var(--color-status-ok)' },
          { label: 'On-Time Delivery', value: `${(OTD_RATE.reduce((a, b) => a + b, 0) / 30).toFixed(1)}%`, color: 'var(--color-status-ok)' },
          { label: 'Order Accuracy', value: `${(ACCURACY.reduce((a, b) => a + b, 0) / 30).toFixed(1)}%`, color: 'var(--color-status-ok)' },
          { label: 'Total Revenue (30d)', value: '₹7.34 Cr', color: undefined },
          { label: 'Total Orders (30d)', value: '47,832', color: undefined },
          { label: 'Incidents (30d)', value: '8', color: 'var(--color-status-warning)' },
        ].map((k) => (
          <StatTile key={k.label} label={k.label} value={k.value} color={k.color} />
        ))}
      </div>

      <Panel title="KPI Trends — Last 30 Days" subtitle="Fill Rate · On-Time Delivery · Order Accuracy">
        <ReactECharts option={kpiChartOption} style={{ height: 250 }} />
      </Panel>

      <Panel title="Incident History" subtitle={`${INCIDENTS.length} incidents`} noPad>
        <div className="data-table-container">
          <table className="data-table">
            <thead>
              <tr>
                <th>Incident</th>
                <th>Type</th>
                <th>Severity</th>
                <th>Warehouse</th>
                <th>Started</th>
                <th>Resolved</th>
                <th style={{ textAlign: 'right' }}>Cost Impact</th>
                <th>Source</th>
              </tr>
            </thead>
            <tbody>
              {INCIDENTS.map((inc) => (
                <tr key={inc.id}>
                  <td><span style={{ fontFamily: 'var(--font-mono)', fontSize: 12 }}>{inc.id}</span></td>
                  <td><span style={{ color: 'var(--color-text-muted)' }}>{inc.type.replace('_', ' ')}</span></td>
                  <td><SeverityBadge label={inc.severity} severity={inc.severity === 'high' ? 'high' : 'warning'} /></td>
                  <td>{inc.warehouse}</td>
                  <td className="tabular-nums" style={{ fontFamily: 'var(--font-mono)', color: 'var(--color-text-muted)' }}>{inc.started}</td>
                  <td className="tabular-nums" style={{ fontFamily: 'var(--font-mono)', color: 'var(--color-text-muted)' }}>{inc.resolved}</td>
                  <td className="tabular-nums font-medium" style={{ textAlign: 'right', color: 'var(--color-status-error)' }}>{inc.cost}</td>
                  <td><SeverityBadge label={inc.simulated ? 'simulated' : 'real'} severity={inc.simulated ? 'info' : 'neutral'} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Panel>
    </div>
  )
}
