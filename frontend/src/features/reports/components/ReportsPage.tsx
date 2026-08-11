import { useMemo } from 'react'
import ReactECharts from 'echarts-for-react'
import { Panel, StatTile, SeverityBadge } from '@/components/common/Panel'

function genKPI(base: number, variance: number, days: number) {
  const arr: number[] = []
  let v = base
  for (let i = 0; i < days; i++) {
    v = Math.min(100, Math.max(0, v + (Math.random() - 0.48) * variance))
    arr.push(Math.round(v * 10) / 10)
  }
  return arr
}

const DAYS_30 = Array.from({ length: 30 }, (_, i) => {
  const d = new Date(); d.setDate(d.getDate() - (29 - i))
  return `${d.getDate()}/${d.getMonth() + 1}`
})

const FILL_RATE  = genKPI(97, 1.2, 30)
const OTD_RATE   = genKPI(93, 2.0, 30)
const ACCURACY   = genKPI(98, 0.8, 30)

function lineChart(xData: string[], series: { name: string; data: number[]; color: string }[]) {
  return {
    backgroundColor: 'transparent',
    animation: false,
    grid: { top: 32, right: 16, bottom: 28, left: 44 },
    tooltip: { trigger: 'axis', backgroundColor: '#1c2128', borderColor: '#30363d', textStyle: { color: '#e6edf3', fontSize: 11 } },
    legend: { top: 4, right: 0, textStyle: { color: '#8b949e', fontSize: 11 }, itemWidth: 10, itemHeight: 10, icon: 'rect' },
    xAxis: { type: 'category', data: xData, axisLabel: { color: '#6e7681', fontSize: 9, interval: 5 }, axisLine: { lineStyle: { color: '#21262d' } }, axisTick: { show: false }, splitLine: { show: false } },
    yAxis: { type: 'value', min: 80, max: 100, splitLine: { lineStyle: { color: '#21262d' } }, axisLabel: { color: '#6e7681', fontSize: 10, formatter: '{value}%' }, axisLine: { show: false }, axisTick: { show: false } },
    series: series.map(s => ({
      name: s.name, type: 'line', data: s.data, smooth: true,
      lineStyle: { color: s.color, width: 1.5 }, itemStyle: { color: s.color }, symbol: 'none',
      areaStyle: { color: `${s.color}10` },
    })),
  }
}

const INCIDENTS = [
  { id: 'INC-0001', type: 'demand_spike',    severity: 'high',     warehouse: 'Mumbai FC',    started: '2024-06-15', resolved: '2024-06-16', cost: '₹2.1L',  simulated: true },
  { id: 'INC-0002', type: 'supplier_delay',  severity: 'high',     warehouse: 'Delhi NCR',    started: '2024-06-10', resolved: '2024-06-12', cost: '₹4.8L',  simulated: true },
  { id: 'INC-0003', type: 'rfid_failure',    severity: 'medium',   warehouse: 'Bangalore FC', started: '2024-06-08', resolved: '2024-06-08', cost: '₹0.3L',  simulated: true },
  { id: 'INC-0004', type: 'truck_breakdown', severity: 'medium',   warehouse: 'Chennai Hub',  started: '2024-06-05', resolved: '2024-06-06', cost: '₹0.8L',  simulated: true },
  { id: 'INC-0005', type: 'route_closure',   severity: 'medium',   warehouse: 'All',          started: '2024-06-01', resolved: '2024-06-03', cost: '₹1.4L',  simulated: true },
]

export default function ReportsPage() {
  const kpiChartOption = useMemo(() => lineChart(DAYS_30, [
    { name: 'Fill Rate',     data: FILL_RATE,  color: '#73bf69' },
    { name: 'On-Time Del.',  data: OTD_RATE,   color: '#5794f2' },
    { name: 'Order Accuracy',data: ACCURACY,   color: '#b877d9' },
  ]), [])

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
      <div>
        <h1 style={{ fontSize: 14, fontWeight: 600, color: 'var(--color-text-primary)' }}>Reports & Analytics</h1>
        <p style={{ fontSize: 11, color: 'var(--color-text-muted)', marginTop: 2 }}>30-day KPI trends · Incident history · Network performance</p>
      </div>

      {/* Summary KPIs */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(6, 1fr)', gap: 6 }}>
        {[
          { label: 'Fill Rate (30d avg)',   value: `${(FILL_RATE.reduce((a,b) => a+b, 0)/30).toFixed(1)}%`,  color: 'var(--color-status-ok)' },
          { label: 'On-Time Delivery',      value: `${(OTD_RATE.reduce((a,b) => a+b, 0)/30).toFixed(1)}%`,   color: 'var(--color-status-ok)' },
          { label: 'Order Accuracy',        value: `${(ACCURACY.reduce((a,b) => a+b, 0)/30).toFixed(1)}%`,   color: 'var(--color-status-ok)' },
          { label: 'Total Revenue (30d)',   value: '₹7.34 Cr',  color: undefined },
          { label: 'Total Orders (30d)',    value: '47,832',     color: undefined },
          { label: 'Incidents (30d)',       value: '8',          color: 'var(--color-status-warning)' },
        ].map(k => (
          <div key={k.label} className="stat-tile">
            <div className="stat-label">{k.label}</div>
            <div className="stat-value" style={k.color ? { color: k.color, fontSize: 18 } : { fontSize: 18 }}>{k.value}</div>
          </div>
        ))}
      </div>

      {/* KPI trend chart */}
      <Panel title="KPI Trends — Last 30 Days" subtitle="Fill Rate · On-Time Delivery · Order Accuracy">
        <ReactECharts option={kpiChartOption} style={{ height: 240 }} />
      </Panel>

      {/* Incident table */}
      <Panel title="Incident History" subtitle={`${INCIDENTS.length} incidents`} noPad>
        <table className="data-table">
          <thead><tr>
            <th>Incident</th><th>Type</th><th>Severity</th><th>Warehouse</th>
            <th>Started</th><th>Resolved</th><th style={{ textAlign: 'right' }}>Cost Impact</th><th>Simulated</th>
          </tr></thead>
          <tbody>
            {INCIDENTS.map(inc => (
              <tr key={inc.id}>
                <td><span style={{ fontFamily: 'var(--font-mono)', fontSize: 11 }}>{inc.id}</span></td>
                <td><span style={{ fontSize: 11, color: 'var(--color-text-muted)' }}>{inc.type.replace('_', ' ')}</span></td>
                <td><SeverityBadge label={inc.severity} severity={inc.severity === 'high' ? 'high' : 'warning'} /></td>
                <td style={{ fontSize: 12 }}>{inc.warehouse}</td>
                <td style={{ fontFamily: 'var(--font-mono)', fontSize: 11, color: 'var(--color-text-muted)' }}>{inc.started}</td>
                <td style={{ fontFamily: 'var(--font-mono)', fontSize: 11, color: 'var(--color-text-muted)' }}>{inc.resolved}</td>
                <td style={{ textAlign: 'right', fontWeight: 500, color: 'var(--color-status-error)' }}>{inc.cost}</td>
                <td><SeverityBadge label={inc.simulated ? 'sim' : 'real'} severity={inc.simulated ? 'info' : 'neutral'} /></td>
              </tr>
            ))}
          </tbody>
        </table>
      </Panel>
    </div>
  )
}
