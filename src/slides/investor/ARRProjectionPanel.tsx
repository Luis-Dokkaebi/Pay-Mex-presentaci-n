import { BarList } from '../../components/charts/BarList'
import { ChartFrame } from '../../components/charts/ChartFrame'
import { LineChart } from '../../components/charts/LineChart'
import { SERIES } from '../../components/charts/scale'
import { Waterfall } from '../../components/charts/Waterfall'
import { Slider } from '../../components/controls'
import { projectionFor } from '../../model/derive'
import { num, usd, usdShort } from '../../model/format'
import { useStore } from '../../state/store'
import type { ScenarioAssumptions } from '../../state/types'

const FIELDS: { key: keyof ScenarioAssumptions; label: string; unit?: string; min: number; max: number; step?: number; hint?: string }[] = [
  { key: 'arpa', label: 'ARPA del año 1', unit: 'USD', min: 20, max: 1000, step: 5 },
  { key: 'arpaStepY2', label: 'Expansión en el año 2', unit: 'USD', min: 0, max: 300, step: 5, hint: 'Aumento del ARPA respecto al año anterior.' },
  { key: 'arpaStepY3', label: 'Expansión en el año 3', unit: 'USD', min: 0, max: 300, step: 5 },
  { key: 'churnPct', label: 'Churn mensual', unit: '%', min: 0, max: 15, step: 0.1 },
  { key: 'initialCustomers', label: 'Clientes pagadores iniciales', min: 0, max: 500, hint: 'Empieza en cero hasta conciliar suscriptores pagados.' },
  { key: 'newPerMonthY1', label: 'Nuevos por mes, año 1', min: 0, max: 100, step: 0.1 },
  { key: 'newPerMonthY2', label: 'Nuevos por mes, año 2', min: 0, max: 200, step: 0.1 },
  { key: 'newPerMonthY3', label: 'Nuevos por mes, año 3', min: 0, max: 400, step: 0.1 },
  { key: 'marginPct', label: 'Margen bruto', unit: '%', min: 5, max: 95 },
  { key: 'contractsM36', label: 'Contratos Kiilonova al mes 36', min: 0, max: 100 },
  { key: 'contractPrice', label: 'Precio por contrato', unit: 'USD/mes', min: 0, max: 20_000, step: 100 },
  { key: 'servicesMonthly', label: 'Servicios no recurrentes', unit: 'USD/mes', min: 0, max: 200_000, step: 500 },
  { key: 'gmvMonthly', label: 'GMV mensual', unit: 'USD', min: 0, max: 5_000_000, step: 10_000, hint: 'Valor bruto transaccionado: no es ingreso.' },
  { key: 'takeRatePct', label: 'Take rate', unit: '%', min: 0, max: 30, step: 0.1 },
]

export function ArrControls() {
  const { derived: d, patchScenario } = useStore()
  return (
    <>
      <h2>Ingresos recurrentes</h2>
      {FIELDS.map((f) => <Slider key={f.key} label={f.label} unit={f.unit} hint={f.hint} min={f.min} max={f.max} step={f.step} value={d.active[f.key]} onChange={(v) => patchScenario({ [f.key]: v })} />)}
    </>
  )
}

const SHOCKS: { label: string; change: (a: ScenarioAssumptions) => Partial<ScenarioAssumptions> }[] = [
  { label: 'ARPA', change: (a) => ({ arpa: a.arpa * 0.8, arpaStepY2: a.arpaStepY2 * 0.8, arpaStepY3: a.arpaStepY3 * 0.8 }) },
  { label: 'Churn', change: (a) => ({ churnPct: a.churnPct * 1.2 }) },
  { label: 'CAC', change: (a) => ({ cac: a.cac * 1.2 }) },
  { label: 'Margen bruto', change: (a) => ({ marginPct: a.marginPct * 0.8 }) },
]

export function ArrCharts() {
  const { state, derived: d } = useStore()
  const { projection: rows, last } = d
  const at = [12, 24, 36].map((m) => rows[m - 1])
  const services = last.services
  const steps = [
    { id: 'sub', label: 'Suscrip-|ciones', value: last.mrrSubscriptions },
    { id: 'ent', label: 'Kiilonova|enterprise', value: last.mrrEnterprise },
    { id: 'srv', label: services ? 'Servicios' : 'Servicios|sin dato', value: services },
    { id: 'trd', label: last.tradeIncome ? 'Margen|comercial' : 'Comercial|sin dato', value: last.tradeIncome },
  ]
  const bridge = steps.map((s, i) => {
    const from = steps.slice(0, i).reduce((sum, x) => sum + x.value, 0)
    return { id: s.id, label: s.label, from, to: from + s.value, tone: 'up' as const }
  })
  const total = steps.reduce((sum, s) => sum + s.value, 0)
  const shocked = SHOCKS.map((s) => {
    const next = { ...d.active, ...s.change(d.active) }
    const end = projectionFor({ ...state, scenarios: { ...state.scenarios, [state.scenarioId]: next } }, state.scenarioId)[35]
    return { label: s.label, arr: end.arr, gross: end.grossProfit * 12 }
  })

  return (
    <>
      <ul className="figures">
        {at.map((r) => <li key={r.month}><span>ARR run-rate, mes {r.month}</span><strong>{usdShort(r.arr)}</strong><small>{num(Math.round(r.customers))} clientes</small></li>)}
        <li><span>Margen bruto, mes 36</span><strong>{usdShort(last.grossProfit)}</strong><small>al mes</small></li>
      </ul>
      <p className="warning">Escenario de planificación, no respaldado por contratos actuales. El contrato único de USD 200,000 no suma a MRR ni ARR.</p>

      <ChartFrame
        title="MRR a 36 meses" kind="simulacion" source="modelo de cohortes" period="36 meses" unit="USD de MRR"
        assumption={`ARPA de ${usd(d.active.arpa)} y churn de ${d.active.churnPct}%`}
        legend={[{ label: 'MRR total', color: SERIES.blue }, { label: 'Kiilonova enterprise', color: SERIES.orange }]}
        table={{ head: ['Mes', 'Clientes', 'Nuevos', 'Perdidos', 'MRR', 'ARR'], rows: rows.map((r) => [r.month, num(r.customers), num(r.newCustomers, 1), num(r.lostCustomers, 1), usd(r.mrr), usd(r.arr)]) }}
      >
        <LineChart
          label="MRR mensual proyectado" format={(v) => usdShort(v)} height={260}
          series={[
            { id: 'mrr', label: 'MRR total', color: SERIES.blue, values: rows.map((r) => r.mrr) },
            { id: 'ent', label: 'Kiilonova enterprise', color: SERIES.orange, values: rows.map((r) => r.mrrEnterprise) },
          ]}
        />
      </ChartFrame>

      <div className="chart-pair">
        <ChartFrame
          title="ARR por línea" kind="simulacion" source="modelo" period="cierre de cada año" unit="USD de ARR" assumption="solo ingresos recurrentes"
          legend={[{ label: 'Suscripciones', color: SERIES.blue }, { label: 'Kiilonova enterprise', color: SERIES.orange }]}
          table={{ head: ['Mes', 'Suscripciones', 'Kiilonova enterprise'], rows: at.map((r) => [r.month, usd(r.mrrSubscriptions * 12), usd(r.mrrEnterprise * 12)]) }}
        >
          <BarList
            format={(v) => usdShort(v)}
            bars={at.flatMap((r) => [
              { id: `s${r.month}`, label: `Mes ${r.month}`, value: r.mrrSubscriptions * 12, color: SERIES.blue },
              { id: `e${r.month}`, label: '', value: r.mrrEnterprise * 12, color: SERIES.orange, detail: `Kiilonova enterprise, mes ${r.month}` },
            ])}
          />
        </ChartFrame>
        <ChartFrame
          title="Puente de ingresos del mes 36" kind="simulacion" source="modelo" period="mes 36" unit="USD al mes" assumption="GMV y principal excluidos"
          table={{ head: ['Componente', 'USD al mes'], rows: [...steps.map((s) => [s.label.replace('-|', '').replace('|', ' '), usd(s.value)]), ['Total', usd(total)]] }}
        >
          <Waterfall label="Puente de ingresos mensuales" format={(v) => usdShort(v)} steps={[...bridge, { id: 'total', label: 'Total', from: 0, to: total, tone: 'total' }]} />
        </ChartFrame>
      </div>

      <h3>Sensibilidad: qué pasa si cada variable empeora 20%</h3>
      <div className="table-wrap" tabIndex={0} role="region" aria-label="Sensibilidad del ARR">
        <table>
          <thead><tr><th scope="col">Variable</th><th scope="col">ARR al mes 36</th><th scope="col">Cambio en ARR</th><th scope="col">Margen bruto anualizado</th></tr></thead>
          <tbody>{shocked.map((s) => <tr key={s.label}><th scope="row">{s.label}</th><td>{usdShort(s.arr)}</td><td>{usdShort(s.arr - last.arr)}</td><td>{usdShort(s.gross)}</td></tr>)}</tbody>
        </table>
      </div>
    </>
  )
}
