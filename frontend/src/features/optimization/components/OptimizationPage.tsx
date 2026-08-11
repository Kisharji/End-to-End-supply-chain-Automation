import { useState } from 'react'
import { Panel, SeverityBadge } from '@/components/common/Panel'
import { Zap, Package, Truck, Users, PlayCircle } from 'lucide-react'

interface OptResult {
  title: string; items: { label: string; value: string; highlight?: boolean }[]
}

const MOCK_RESULTS: Record<string, OptResult> = {
  inventory: {
    title: 'Inventory Allocation',
    items: [
      { label: 'Transfers recommended', value: '8 transfers' },
      { label: 'High-util warehouses', value: '2 (BLR >91%, MUM >87%)', highlight: true },
      { label: 'Low-util targets', value: '1 (HYD 65%)' },
      { label: 'Estimated saving', value: '₹3.4L / month', highlight: true },
      { label: 'Rebalance time', value: '~48 hours' },
      { label: 'SKUs involved', value: '24 SKUs' },
    ],
  },
  routes: {
    title: 'Route Optimization',
    items: [
      { label: 'Routes analyzed', value: '25 routes' },
      { label: 'Routes optimized', value: '7 routes', highlight: true },
      { label: 'Total fuel saving', value: '₹1.8L / month', highlight: true },
      { label: 'CO₂ reduction', value: '420 kg / month' },
      { label: 'Avg distance saved', value: '82 km / route' },
      { label: 'Congested routes', value: '3 (NH48, NH58, SH17)' },
    ],
  },
  suppliers: {
    title: 'Supplier Selection',
    items: [
      { label: 'Suppliers evaluated', value: '24 suppliers' },
      { label: 'Top recommendation', value: 'Shadowfax Technologies', highlight: true },
      { label: 'Avg reliability score', value: '81.4 / 100' },
      { label: 'Low-reliability flagged', value: '3 suppliers', highlight: true },
      { label: 'Contract renewals due', value: '2 in 30 days' },
      { label: 'Quality-adj. ranking', value: 'Completed' },
    ],
  },
}

export default function OptimizationPage() {
  const [results, setResults] = useState<Record<string, OptResult>>({})
  const [loading, setLoading] = useState<string | null>(null)

  const run = async (key: string) => {
    setLoading(key)
    await new Promise(r => setTimeout(r, 200))
    setResults(prev => ({ ...prev, [key]: MOCK_RESULTS[key] }))
    setLoading(null)
  }

  const runAll = async () => {
    setLoading('all')
    await new Promise(r => setTimeout(r, 300))
    setResults(MOCK_RESULTS)
    setLoading(null)
  }

  const engines = [
    { key: 'inventory', label: 'Inventory Allocation', icon: Package, desc: 'Rebalance stock across warehouses to reduce utilization extremes' },
    { key: 'routes',    label: 'Route Optimization',   icon: Truck,   desc: 'Heuristic greedy route optimizer — reduce fuel cost and delay' },
    { key: 'suppliers', label: 'Supplier Selection',   icon: Users,   desc: 'Score and rank suppliers by reliability × quality composite' },
  ]

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
      <div className="flex items-center justify-between">
        <div>
          <h1 style={{ fontSize: 14, fontWeight: 600, color: 'var(--color-text-primary)' }}>Optimization Engine</h1>
          <p style={{ fontSize: 11, color: 'var(--color-text-muted)', marginTop: 2 }}>
            Heuristic optimizers for inventory, routing, and supplier selection
          </p>
        </div>
        <button className="btn btn-primary" onClick={runAll} disabled={loading === 'all'}>
          {loading === 'all'
            ? <><div style={{ width: 12, height: 12, border: '2px solid rgba(255,255,255,0.3)', borderTopColor: '#fff', borderRadius: '50%', animation: 'spin 0.7s linear infinite' }} />Running…</>
            : <><Zap size={12} />Run All Optimizers</>
          }
        </button>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8 }}>
        {engines.map(({ key, label, icon: Icon, desc }) => (
          <div key={key} style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            <Panel title={label}>
              <div style={{ fontSize: 11, color: 'var(--color-text-muted)', marginBottom: 10 }}>{desc}</div>

              {results[key] ? (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                  {results[key].items.map(item => (
                    <div key={item.label} style={{ display: 'flex', justifyContent: 'space-between', padding: '4px 0', borderBottom: '1px solid var(--color-border-subtle)', fontSize: 12 }}>
                      <span style={{ color: 'var(--color-text-muted)' }}>{item.label}</span>
                      <span style={{ fontWeight: 500, color: item.highlight ? 'var(--color-accent-blue)' : 'var(--color-text-primary)' }}>{item.value}</span>
                    </div>
                  ))}
                  <SeverityBadge label="Optimization complete" severity="ok" />
                </div>
              ) : (
                <button
                  className="btn btn-default"
                  style={{ width: '100%', justifyContent: 'center' }}
                  onClick={() => run(key)}
                  disabled={loading === key}
                >
                  {loading === key
                    ? <><div style={{ width: 12, height: 12, border: '2px solid var(--color-border-strong)', borderTopColor: 'var(--color-accent-blue)', borderRadius: '50%', animation: 'spin 0.7s linear infinite' }} />Running…</>
                    : <><PlayCircle size={12} />Run {label}</>
                  }
                </button>
              )}
            </Panel>
          </div>
        ))}
      </div>

      <Panel title="Optimization Methodology">
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 16, fontSize: 12 }}>
          {[
            { title: 'Inventory Allocation', points: ['Query warehouses with util >85% and <50%', 'Compute transfer qty = (util_high - 75%) × capacity / 2', 'Rank by proximity and transport cost estimate', 'Return top 10 transfer recommendations'] },
            { title: 'Route Optimization', points: ['Identify routes with traffic_factor >1.8', 'Apply greedy improvement: reduce factor by 0.5', 'Compute fuel saving = Δfactor × fuel_cost_estimate', 'Recalculate CO₂ at 2.31 kg/litre'] },
            { title: 'Supplier Selection', points: ['Score = reliability × 0.5 + quality_rating × 10 × 0.5', 'Flag suppliers with score <70 as high-risk', 'Rank top 5 per product category', 'Surface contract renewals due in 30 days'] },
          ].map(s => (
            <div key={s.title}>
              <div style={{ fontWeight: 600, color: 'var(--color-text-secondary)', marginBottom: 6 }}>{s.title}</div>
              <ol style={{ listStyleType: 'decimal', paddingLeft: 16, display: 'flex', flexDirection: 'column', gap: 4 }}>
                {s.points.map(p => <li key={p} style={{ color: 'var(--color-text-muted)', lineHeight: 1.5 }}>{p}</li>)}
              </ol>
            </div>
          ))}
        </div>
      </Panel>
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  )
}
