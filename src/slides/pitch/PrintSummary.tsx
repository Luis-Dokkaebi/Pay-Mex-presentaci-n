import { EVIDENCE, SCENARIOS } from '../../content/labels'
import { KPI_INFO, KPI_ORDER } from '../../content/pitch'
import { num, pct, usd, usdShort } from '../../model/format'
import { useStore } from '../../state/store'
import { kpiKind, kpiValue } from './kpis'

/** Solo aparece al imprimir o guardar como PDF. */
export function PrintSummary() {
  const { state, derived: d } = useStore()
  const c = state.capital
  return (
    <section className="print-only" aria-hidden="true">
      <h2>PAY MEX: resumen de la propuesta</h2>
      <p>Escenario {SCENARIOS[state.scenarioId].toLowerCase()} · {state.updatedAt} · Simulación, no es promesa de retorno ni de valuación.</p>
      <p>{usdShort(c.investment)} por {pct(c.stakePct / 100)}: {usdShort(d.pre)} pre-money y {usdShort(d.post)} post-money implícitas. Segundo tramo de {usdShort(state.tranche.amount)} con {d.conditionsMet} de {state.tranche.conditions.length} condiciones comprobadas.</p>
      <table>
        <thead><tr><th>Indicador</th><th>Valor</th><th>Estado</th><th>Fuente</th><th>Fecha</th></tr></thead>
        <tbody>{KPI_ORDER.map((id) => <tr key={id}><th>{KPI_INFO[id].name}</th><td>{kpiValue(id, state, d)}</td><td>{KPI_INFO[id].status ?? EVIDENCE[kpiKind(id, state)].label}</td><td>{state.kpiLog[id].source}</td><td>{state.kpiLog[id].date || 'Sin fecha'}</td></tr>)}</tbody>
      </table>
      <table>
        <thead><tr><th>Uso de capital (hipotético)</th><th>%</th><th>USD</th></tr></thead>
        <tbody>{c.allocation.map((a) => <tr key={a.id}><th>{a.name}</th><td>{num(a.pct, 1)}</td><td>{usd((c.investment * a.pct) / 100)}</td></tr>)}</tbody>
      </table>
    </section>
  )
}
