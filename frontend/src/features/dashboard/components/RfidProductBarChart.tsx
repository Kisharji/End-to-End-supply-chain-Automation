import { useState, useEffect, useMemo } from 'react'
import ReactECharts from 'echarts-for-react'
import { Panel } from '@/components/common/Panel'
import { useTheme } from '@/hooks/useTheme'
import api from '@/lib/api'

interface ProductRFIDData {
  sku: string
  name: string
  in: number
  out: number
  is_simulation?: boolean
}

export function RfidProductBarChart() {
  const { isDark } = useTheme()
  const [data, setData] = useState<ProductRFIDData[]>([])

  useEffect(() => {
    const fetchAnalytics = async () => {
      try {
        const res = await api.get<ProductRFIDData[]>('/analytics/rfid-products')
        const sorted = res.data.sort((a, b) => (b.in + b.out) - (a.in + a.out))
        setData(sorted.slice(0, 30))
      } catch (err) {
        console.error('Failed to fetch RFID product analytics', err)
      }
    }

    fetchAnalytics()
    const interval = setInterval(fetchAnalytics, 5000)
    return () => clearInterval(interval)
  }, [])

  const option = useMemo(() => {
    const textPrimary = isDark ? '#F8FAFC' : '#0F172A'
    const textSecondary = isDark ? '#CBD5E1' : '#334155'
    const axisLabelColor = isDark ? '#94A3B8' : '#475569'
    const splitLineColor = isDark ? 'rgba(148, 163, 184, 0.08)' : '#E2E8F0'
    const reversed = [...data].reverse()

    return {
      backgroundColor: 'transparent',
      animation: true,
      animationDuration: 250,
      tooltip: {
        trigger: 'axis',
        axisPointer: { type: 'shadow', shadowStyle: { color: isDark ? 'rgba(255,255,255,0.03)' : 'rgba(15,23,42,0.03)' } },
        className: 'echarts-tooltip-override',
        textStyle: { color: textPrimary, fontSize: 12, fontWeight: 500 },
        backgroundColor: 'transparent',
        borderColor: 'transparent',
        padding: 0,
      },
      legend: {
        data: ['Stock IN', 'Stock OUT'],
        textStyle: { color: axisLabelColor, fontSize: 12, fontWeight: 500 },
        top: 0,
        right: 0,
        itemWidth: 10,
        itemHeight: 10,
        icon: 'circle',
      },
      grid: {
        left: '2%',
        right: '2%',
        bottom: '2%',
        top: 32,
        containLabel: true,
      },
      xAxis: {
        type: 'value',
        splitLine: { lineStyle: { color: splitLineColor, type: 'dashed' } },
        axisLabel: { color: axisLabelColor, fontSize: 11 },
        axisLine: { show: false },
      },
      yAxis: {
        type: 'category',
        data: reversed.map((d) => `${d.name} (${d.sku})`),
        axisLabel: {
          color: textSecondary,
          fontSize: 11,
          formatter: (val: string) => (val.length > 24 ? `${val.substring(0, 24)}…` : val),
        },
        axisLine: { show: false },
        axisTick: { show: false },
      },
      series: [
        {
          name: 'Stock IN',
          type: 'bar',
          stack: 'total',
          barWidth: '60%',
          label: {
            show: true,
            formatter: (p: any) => (p.value > 0 ? p.value : ''),
            color: '#ffffff',
            fontSize: 10,
            fontWeight: 600,
          },
          itemStyle: {
            color: (params: any) => (reversed[params.dataIndex]?.is_simulation ? '#2563EB' : '#10B981'),
          },
          data: reversed.map((d) => d.in),
        },
        {
          name: 'Stock OUT',
          type: 'bar',
          stack: 'total',
          barWidth: '60%',
          label: {
            show: true,
            formatter: (p: any) => (p.value > 0 ? p.value : ''),
            color: '#ffffff',
            fontSize: 10,
            fontWeight: 600,
          },
          itemStyle: {
            color: (params: any) => (reversed[params.dataIndex]?.is_simulation ? '#7C3AED' : '#D97706'),
            borderRadius: [0, 3, 3, 0],
          },
          data: reversed.map((d) => d.out),
        },
      ],
    }
  }, [data, isDark])

  return (
    <Panel title="RFID Stock IN/OUT by Product" subtitle="Total activity across top 30 SKUs">
      <div style={{ height: 400, width: '100%' }}>
        {data.length > 0 ? (
          <ReactECharts
            option={option}
            style={{ height: '100%', width: '100%' }}
            notMerge={false}
            lazyUpdate={true}
          />
        ) : (
          <div className="flex h-full items-center justify-center text-xs font-medium" style={{ color: 'var(--color-text-muted)' }}>
            Waiting for RFID simulator events…
          </div>
        )}
      </div>
    </Panel>
  )
}
