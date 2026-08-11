import { useMemo } from 'react'
import { motion } from 'framer-motion'
import ReactECharts from 'echarts-for-react'

const INVENTORY_DATA = {
  warehouses: ['Mumbai', 'Delhi NCR', 'Bangalore', 'Hyderabad', 'Chennai'],
  onHand: [3420, 4150, 2890, 1980, 2560],
  reserved: [580, 720, 410, 290, 380],
  safetyStock: [400, 500, 350, 250, 300],
}

export function InventoryChart() {
  const option = useMemo(() => ({
    backgroundColor: 'transparent',
    tooltip: {
      trigger: 'axis',
      backgroundColor: 'rgba(17, 24, 39, 0.95)',
      borderColor: 'rgba(255,255,255,0.08)',
      textStyle: { color: '#E5E7EB', fontSize: 11 },
    },
    legend: {
      data: ['On Hand', 'Reserved', 'Safety Stock', 'Simulated Surge (Digital Twin)'],
      bottom: 0,
      textStyle: { color: '#9CA3AF', fontSize: 10 },
    },
    grid: { top: 20, right: 20, bottom: 40, left: 50, containLabel: false },
    xAxis: {
      type: 'category',
      data: INVENTORY_DATA.warehouses,
      axisLine: { lineStyle: { color: 'rgba(255,255,255,0.08)' } },
      axisLabel: { color: '#9CA3AF', fontSize: 10 },
    },
    yAxis: {
      type: 'value',
      splitLine: { lineStyle: { color: 'rgba(255,255,255,0.04)' } },
      axisLabel: { color: '#9CA3AF', fontSize: 10 },
    },
    series: [
      {
        name: 'On Hand',
        type: 'bar',
        data: INVENTORY_DATA.onHand,
        barWidth: '30%',
        itemStyle: { color: '#06B6D4', borderRadius: [4, 4, 0, 0] },
      },
      {
        name: 'Reserved',
        type: 'bar',
        data: INVENTORY_DATA.reserved,
        barWidth: '30%',
        itemStyle: { color: '#8B5CF6', borderRadius: [4, 4, 0, 0] },
      },
      {
        name: 'Safety Stock',
        type: 'line',
        data: INVENTORY_DATA.safetyStock,
        lineStyle: { color: '#F59E0B', type: 'dashed', width: 2 },
        itemStyle: { color: '#F59E0B' },
        symbol: 'circle',
        symbolSize: 6,
      },
      {
        name: 'Simulated Surge (Digital Twin)',
        type: 'line',
        data: [4200, 4800, 3100, 2300, 2900],
        lineStyle: { color: '#ec4899', type: 'dashed', width: 2 },
        itemStyle: { color: '#ec4899' },
        symbol: 'triangle',
        symbolSize: 8,
      },
    ],
  }), [])

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.05 }}
      className="glass-card p-5 relative overflow-hidden"
    >
      {/* Subtle animated gradient background for simulation awareness */}
      <div className="absolute inset-0 bg-gradient-to-tr from-pink-500/5 to-purple-500/5 pointer-events-none animate-pulse" />
      <div className="relative z-10 flex justify-between items-center mb-4">
        <h3 className="text-sm font-semibold text-white">Inventory Health by Warehouse</h3>
        <span className="text-[10px] font-bold tracking-wider px-2 py-0.5 rounded bg-pink-500/20 text-pink-400 border border-pink-500/30">SIMULATION ACTIVE</span>
      </div>
      <ReactECharts option={option} style={{ height: 260 }} />
    </motion.div>
  )
}
