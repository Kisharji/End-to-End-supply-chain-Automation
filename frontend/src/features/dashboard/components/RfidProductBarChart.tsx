import { useState, useEffect, useMemo } from 'react'
import ReactECharts from 'echarts-for-react'
import { Panel } from '@/components/common/Panel'
import api from '@/lib/api'

interface ProductRFIDData {
  sku: string
  name: string
  in: number
  out: number
  is_simulation?: boolean
}

export function RfidProductBarChart() {
  const [data, setData] = useState<ProductRFIDData[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchAnalytics = async () => {
      try {
        const res = await api.get<ProductRFIDData[]>('/analytics/rfid-products')
        const sorted = res.data.sort((a, b) => (b.in + b.out) - (a.in + a.out))
        setData(sorted.slice(0, 30))
      } catch (err) {
        console.error("Failed to fetch RFID product analytics", err)
      } finally {
        setLoading(false)
      }
    }
    
    fetchAnalytics()
    const interval = setInterval(fetchAnalytics, 5000)
    return () => clearInterval(interval)
  }, [])

  const option = useMemo(() => ({
    backgroundColor: 'transparent',
    animation: true,
    animationDuration: 300,
    animationEasing: 'cubicOut',
    tooltip: {
      trigger: 'axis',
      axisPointer: { type: 'shadow', shadowStyle: { color: 'rgba(255,255,255,0.03)' } },
      className: 'echarts-tooltip-override',
      textStyle: { color: '#fafafa', fontSize: 12, fontWeight: 500 },
      backgroundColor: 'transparent',
      borderColor: 'transparent',
      padding: 0,
    },
    legend: {
      data: ['Stock IN', 'Stock OUT'],
      textStyle: { color: '#a1a1aa', fontSize: 12, fontWeight: 500 },
      top: 0,
      right: 0,
      itemWidth: 12,
      itemHeight: 12,
      icon: 'circle'
    },
    grid: {
      left: '2%',
      right: '2%',
      bottom: '0%',
      top: 32,
      containLabel: true
    },
    xAxis: {
      type: 'value',
      splitLine: { lineStyle: { color: 'rgba(255,255,255,0.04)', type: 'dashed' } },
      axisLabel: { color: '#71717a', fontSize: 11 },
      axisLine: { show: false }
    },
    yAxis: {
      type: 'category',
      data: [...data].reverse().map(d => `${d.name} (${d.sku})`),
      axisLabel: { 
        color: '#d4d4d8', 
        fontSize: 11,
        formatter: (val: string) => val.length > 24 ? val.substring(0, 24) + '...' : val
      },
      axisLine: { show: false },
      axisTick: { show: false }
    },
    series: [
      {
        name: 'Stock IN',
        type: 'bar',
        stack: 'total',
        barWidth: '60%',
        label: {
          show: true,
          formatter: (p: any) => p.value > 0 ? p.value : '',
          color: '#ffffff',
          fontSize: 10,
          fontWeight: 600
        },
        itemStyle: { 
          color: (params: any) => {
            const dataItem = [...data].reverse()[params.dataIndex]
            return dataItem?.is_simulation ? '#c026d3' : '#10b981' // fuchsia for simulated IN, emerald for real IN
          },
          borderRadius: [0, 0, 0, 0] 
        },
        data: [...data].reverse().map(d => d.in)
      },
      {
        name: 'Stock OUT',
        type: 'bar',
        stack: 'total',
        barWidth: '60%',
        label: {
          show: true,
          formatter: (p: any) => p.value > 0 ? p.value : '',
          color: '#ffffff',
          fontSize: 10,
          fontWeight: 600
        },
        itemStyle: { 
          color: (params: any) => {
            const dataItem = [...data].reverse()[params.dataIndex]
            return dataItem?.is_simulation ? '#e879f9' : '#f59e0b' // lighter fuchsia for simulated OUT, amber for real OUT
          },
          borderRadius: [0, 4, 4, 0] 
        },
        data: [...data].reverse().map(d => d.out)
      }
    ]
  }), [data])

  return (
    <Panel
      title="RFID Stock IN/OUT by Product"
      subtitle="Total activity across top 30 SKUs"
      style={{ height: '100%' }}
    >
      <div style={{ height: 420, width: '100%', marginTop: 'var(--space-2)' }}>
        {data.length > 0 ? (
          <ReactECharts 
            option={option} 
            style={{ height: '100%', width: '100%' }} 
            notMerge={false}
            lazyUpdate={true}
          />
        ) : (
          <div className="flex h-full items-center justify-center text-sm font-medium text-[var(--color-text-muted)]">
            Waiting for RFID simulator events...
          </div>
        )}
      </div>
    </Panel>
  )
}
