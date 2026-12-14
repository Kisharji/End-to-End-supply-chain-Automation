import { useState } from 'react'
import { Panel, SeverityBadge } from '@/components/common/Panel'
import { Zap, Package, Truck, Users, PlayCircle } from 'lucide-react'
import api from '@/lib/api'

interface OptItem {
  label: string
  value: string
  highlight?: boolean
}

interface OptResult {
  title: string
  items: OptItem[]
}

function mapInventoryResult(d: any): OptResult {
  const high = (d.high_utilization_warehouses || []).map((w: any) => `${w.name} (${w.utilization}%)`).join(', ') || 'None'
  const low = (d.low_utilization_warehouses || []).map((w: any) => `${w.name} (${w.utilization}%)`).join(', ') || 'None'
  return {
    title: 'Inventory Allocation',
    items: [
      { label: 'Transfers recommended', value: `${d.transfers_recommended ?? 0} transfers`, highlight: true },
      { label: 'High-util warehouses', value: high },
      { label: 'Low-util targets', value: low },
      { label: 'Estimated saving', value: `₹${(d.estimated_saving_inr ?? 0).toLocaleString('en-IN')}`, highlight: true },
      { label: 'Monthly projected', value: `₹${(d.estimated_saving_monthly_inr ?? 0).toLocaleString('en-IN')}` },
    ],
  }
}

function mapRoutesResult(d: any): OptResult {
  return {
    title: 'Route Optimization',
    items: [
      { label: 'Routes analyzed', value: `${d.routes_analyzed ?? 0} routes` },
      { label: 'Routes optimized', value: `${d.routes_optimized ?? 0} routes`, highlight: true },
      { label: 'Total fuel saving', value: `₹${(d.total_fuel_saving_inr ?? 0).toLocaleString('en-IN')}`, highlight: true },
      { label: 'CO₂ reduction', value: `${d.co2_reduction_kg ?? 0} kg` },
      { label: 'Congested lanes', value: String((d.congested_routes || []).length) },
    ],
  }
}

function mapSuppliersResult(d: any): OptResult {
  const top = d.top_suppliers?.[0]?.name ?? 'N/A'
  return {
    title: 'Supplier Selection',
    items: [
      { label: 'Suppliers evaluated', value: `${d.suppliers_evaluated ?? 0} suppliers` },
      { label: 'Top recommendation', value: top, highlight: true },
      { label: 'Top-tier candidates', value: `${(d.top_suppliers || []).length} vendors` },
      { label: 'High-risk flagged', value: `${(d.high_risk_suppliers || []).length} suppliers`, highlight: (d.high_risk_suppliers || []).length > 0 },
    ],
  }
}

export default function OptimizationPage() {
  const [results, setResults] = useState<Record<string, OptResult>>({})
  const [loading, setLoading] = useState<string | null>(null)

  const run = async (key: 'inventory' | 'routes' | 'suppliers') => {
    setLoading(key)
    try {
      const res = await api.get(`/optimization/${key}`)
      const mapped =
        key === 'inventory'
          ? mapInventoryResult(res.data)
          : key === 'routes'
            ? mapRoutesResult(res.data)
            : mapSuppliersResult(res.data)
      setResults((prev) => ({ ...prev, [key]: mapped }))
    } catch (err) {
      console.error(`Failed to run ${key} optimizer`, err)
    } finally {
      setLoading(null)
    }
  }

  const runAll = async () => {
    setLoading('all')
    try {
      const res = await api.post('/optimization/run-all')
      setResults({
        inventory: mapInventoryResult(res.data.inventory_allocation || {}),
        routes: mapRoutesResult(res.data.route_optimization || {}),
        suppliers: mapSuppliersResult(res.data.supplier_selection || {}),
      })
    } catch (err) {
      console.error('Failed to run all optimizers', err)
    } finally {
      setLoading(null)
    }
  }

  const engines = [
    { key: 'inventory' as const, label: 'Inventory Allocation', icon: Package, desc: 'Rebalance stock across warehouses to reduce utilization extremes' },
    { key: 'routes' as const, label: 'Route Optimization', icon: Truck, desc: 'Heuristic greedy route optimizer — reduce fuel cost and delay' },
    { key: 'suppliers' as const, label: 'Supplier Selection', icon: Users, desc: 'Score and rank suppliers by reliability × quality composite' },
  ]

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 style={{ fontSize: 18, fontWeight: 600, color: 'var(--color-text-primary)', letterSpacing: '-0.01em' }}>
            Optimization Engine
          </h1>
          <p style={{ fontSize: 12, color: 'var(--color-text-muted)', marginTop: 2 }}>
            Heuristic optimizers for inventory allocation, route congestion, and supplier scoring
          </p>
        </div>
        <button type="button" className="btn btn-primary" onClick={runAll} disabled={loading === 'all'}>
          <Zap size={14} aria-hidden="true" />
          {loading === 'all' ? 'Running Optimizers…' : 'Run All Optimizers'}
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {engines.map(({ key, label, icon: Icon, desc }) => (
          <Panel
            key={key}
            title={label}
            actions={<Icon size={15} aria-hidden="true" style={{ color: 'var(--color-text-muted)' }} />}
          >
            <p style={{ fontSize: 12, color: 'var(--color-text-muted)', marginBottom: 14, lineHeight: 1.5 }}>{desc}</p>

            {results[key] ? (
              <div className="flex flex-col gap-2">
                {results[key].items.map((item) => (
                  <div
                    key={item.label}
                    className="flex items-center justify-between gap-2 py-1.5 text-xs"
                    style={{ borderBottom: '1px solid var(--color-border-subtle)' }}
                  >
                    <span style={{ color: 'var(--color-text-muted)' }}>{item.label}</span>
                    <span
                      className="tabular-nums font-medium text-right"
                      style={{ color: item.highlight ? 'var(--color-accent-blue)' : 'var(--color-text-primary)' }}
                    >
                      {item.value}
                    </span>
                  </div>
                ))}
                <div className="flex items-center justify-between pt-2">
                  <SeverityBadge label="Optimization complete" severity="ok" />
                  <button
                    type="button"
                    className="btn btn-ghost"
                    style={{ fontSize: 11, padding: '3px 8px', minHeight: 26 }}
                    onClick={() => run(key)}
                    disabled={loading === key}
                  >
                    Re-run
                  </button>
                </div>
              </div>
            ) : (
              <button
                type="button"
                className="btn btn-default w-full"
                onClick={() => run(key)}
                disabled={loading === key}
              >
                <PlayCircle size={14} aria-hidden="true" />
                {loading === key ? 'Running…' : `Run ${label}`}
              </button>
            )}
          </Panel>
        ))}
      </div>

      <Panel title="Optimization Methodology">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 text-xs">
          {[
            { title: 'Inventory Allocation', points: ['Query warehouses with util >85% and <50%', 'Compute transfer qty based on available stock', 'Estimate holding cost savings per unit', 'Return top transfer recommendations'] },
            { title: 'Route Optimization', points: ['Identify routes with traffic_factor >1.8', 'Apply greedy improvement: reduce factor by 0.5', 'Compute fuel saving from reduced congestion', 'Recalculate CO₂ at 2.31 kg/litre'] },
            { title: 'Supplier Selection', points: ['Score = reliability × 0.5 + quality_rating × 10 × 0.5', 'Flag suppliers with score <60 as high-risk', 'Rank top 5 performing suppliers', 'Surface vendor risk ratings in dashboard'] },
          ].map((s) => (
            <div key={s.title}>
              <div style={{ fontWeight: 600, color: 'var(--color-text-primary)', marginBottom: 6 }}>{s.title}</div>
              <ol className="list-decimal pl-4 flex flex-col gap-1.5">
                {s.points.map((p) => (
                  <li key={p} style={{ color: 'var(--color-text-muted)', lineHeight: 1.5 }}>{p}</li>
                ))}
              </ol>
            </div>
          ))}
        </div>
      </Panel>
    </div>
  )
}
