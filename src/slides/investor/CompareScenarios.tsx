import { ChartFrame } from '../../components/charts/ChartFrame'
import { LineChart } from '../../components/charts/LineChart'
import { SERIES } from '../../components/charts/scale'
import { Modal } from '../../components/Modal'
import { SCENARIOS } from '../../content/labels'
import { SCENARIO_IDS, unitEconomics } from '../../model/derive'
import { months, num, times, usd, usdShort } from '../../model/format'
import { useStore } from '../../state/store'

const COLOR = { conservador: SERIES.orange, base: SERIES.blue, acelerado: SERIES.aqua }

export function CompareScenarios({ onClose }: { onClose: () => void }) {
  const { state, derived: d } = useStore()
  const columns = SCENARIO_IDS.map((id) => ({ id, a: state.scenarios[id], unit: unitEconomics(state, id), last: d.projections[id][35] }))
  const rows: [string, (c: (typeof columns)[number]) => string][] = [
    ['Clientes al mes 36', (c) => num(c.last.customers)],
    ['ARPA inicial', (c) => usd(c.a.arpa)],
    ['Churn mensual', (c) => `${c.a.churnPct}%`],
    ['Margen bruto', (c) => `${c.a.marginPct}%`],
    ['CAC', (c) => usd(c.a.cac)],
    ['LTV/CAC', (c) => times(c.unit.ltvCac)],
    ['Payback', (c) => months(c.unit.payback, 2)],
    ['MRR al mes 36', (c) => usdShort(c.last.mrr)],
    ['ARR al mes 36', (c) => usdShort(c.last.arr)],
    ['Gasto de adquisición acumulado', (c) => usdShort(c.last.cumulativeAcquisitionSpend)],
  ]
  return (
    <Modal title="Comparar escenarios" wide onClose={onClose}>
      <ChartFrame
        title="ARR por escenario" kind="simulacion" source="modelo" period="36 meses" unit="USD de ARR" assumption="cada escenario conserva sus propios cambios"
        legend={SCENARIO_IDS.map((id) => ({ label: SCENARIOS[id], color: COLOR[id] }))}
        table={{ head: ['Mes', ...SCENARIO_IDS.map((id) => SCENARIOS[id])], rows: d.projection.map((r, i) => [r.month, ...SCENARIO_IDS.map((id) => usd(d.projections[id][i].arr))]) }}
      >
        <LineChart label="ARR de los tres escenarios" format={(v) => usdShort(v)} series={SCENARIO_IDS.map((id) => ({ id, label: SCENARIOS[id], color: COLOR[id], values: d.projections[id].map((r) => r.arr) }))} />
      </ChartFrame>
      <div className="table-wrap" tabIndex={0} role="region" aria-label="Comparación de escenarios">
        <table>
          <thead><tr><th scope="col">Concepto</th>{columns.map((c) => <th key={c.id} scope="col">{SCENARIOS[c.id]}</th>)}</tr></thead>
          <tbody>{rows.map(([label, get]) => <tr key={label}><th scope="row">{label}</th>{columns.map((c) => <td key={c.id}>{get(c)}</td>)}</tr>)}</tbody>
        </table>
      </div>
    </Modal>
  )
}
