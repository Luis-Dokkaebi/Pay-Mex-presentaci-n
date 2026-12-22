import { EvidenceStatusBadge } from '../components/EvidenceStatusBadge'
import { months, num, pct, times, usd, usdShort } from '../model/format'
import { arr } from '../model/finance'
import { useStore } from '../state/store'
import type { EvidenceKind } from '../state/types'

interface Metric { label: string; value: string; kind: EvidenceKind }

export function MetricsPanel() {
  const { state, derived: d } = useStore()
  const datum = (id: string) => state.team.find((t) => t.id === id)
  const teamMetric = (id: string, label: string, format: (v: number | null) => string): Metric => {
    const t = datum(id)
    return { label, value: format(t?.value ?? null), kind: t?.level ?? 'pendiente' }
  }
  const realMrr = datum('mrr')

  const main: Metric[] = [
    { label: 'ARR real', value: realMrr?.value == null ? 'No validado' : usdShort(arr(realMrr.value)), kind: realMrr?.level ?? 'pendiente' },
    teamMetric('activos', 'Usuarios activos', (v) => num(v)),
    { ...teamMetric('proyecto', 'Contrato a la medida', usdShort), label: 'Contrato único, no ARR' },
  ]
  const more: Metric[] = [
    teamMetric('mrr', 'MRR real', usd),
    teamMetric('servicios', 'Ingresos no recurrentes', usd),
    teamMetric('gmv', 'GMV', usd),
    { label: 'Take rate', value: d.active.takeRatePct ? pct(d.active.takeRatePct / 100) : 'Sin dato', kind: d.active.takeRatePct ? 'simulacion' : 'pendiente' },
    { label: 'Margen bruto', value: pct(d.active.marginPct / 100), kind: 'simulacion' },
    { label: 'Contribución por cliente', value: `${usd(d.active.arpa * (d.active.marginPct / 100))} al mes`, kind: 'simulacion' },
    { label: 'CAC', value: usd(d.unit.cac), kind: 'simulacion' },
    { label: 'Payback', value: months(d.unit.payback, 2), kind: 'simulacion' },
    { label: 'LTV', value: usd(d.unit.ltv), kind: 'simulacion' },
    { label: 'LTV/CAC', value: times(d.unit.ltvCac), kind: 'simulacion' },
    { label: 'Churn mensual', value: pct(d.active.churnPct / 100), kind: 'simulacion' },
    teamMetric('retencion', 'Retención por cohorte', (v) => pct(v === null ? null : v / 100)),
    { label: 'Retención neta y bruta', value: 'Sin dato', kind: 'pendiente' },
    { label: 'Mora y pérdida crediticia', value: 'Sin cartera real', kind: 'pendiente' },
    { label: 'Rotación y custodia de metales', value: 'Sin operación real', kind: 'pendiente' },
    { label: 'Concentración de clientes', value: 'Sin dato', kind: 'pendiente' },
  ]
  return (
    <div className="metrics">
      <ul className="metric-main">
        {main.map((m) => <li key={m.label}><span>{m.label}</span><strong>{m.value}</strong><EvidenceStatusBadge kind={m.kind} /></li>)}
      </ul>
      <details>
        <summary>Ver las {more.length} métricas restantes</summary>
        <ul className="metric-list">
          {more.map((m) => <li key={m.label}><span>{m.label}</span><strong>{m.value}</strong><EvidenceStatusBadge kind={m.kind} /></li>)}
        </ul>
      </details>
    </div>
  )
}
