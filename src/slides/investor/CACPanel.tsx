import { BarList } from '../../components/charts/BarList'
import { ChartFrame } from '../../components/charts/ChartFrame'
import { LineChart } from '../../components/charts/LineChart'
import { SERIES } from '../../components/charts/scale'
import { Slider, Toggle } from '../../components/controls'
import { EvidenceStatusBadge } from '../../components/EvidenceStatusBadge'
import { cac, isLtvUnreliable, ltvToCac, paybackMonths, simpleLtv } from '../../model/finance'
import { months, num, times, usd, usdShort } from '../../model/format'
import { useStore } from '../../state/store'
import { FAMILY_COLOR } from './families'

export function CacControls() {
  const { state, derived: d, patch, patchScenario } = useStore()
  const a = d.active
  return (
    <>
      <h2>Economía por cliente</h2>
      <Slider label="CAC objetivo" unit="USD" value={a.cac} min={100} max={2500} step={10} hint="Gasto de ventas y marketing dividido entre nuevos clientes pagadores." onChange={(v) => patchScenario({ cac: v })} />
      <Slider label="ARPA mensual" unit="USD" value={a.arpa} min={20} max={1000} step={5} hint="Ingreso medio mensual por cliente pagador." onChange={(v) => patchScenario({ arpa: v })} />
      <Slider label="Margen bruto" unit="%" value={a.marginPct} min={5} max={95} onChange={(v) => patchScenario({ marginPct: v })} />
      <Slider label="Churn mensual" unit="%" value={a.churnPct} min={0} max={15} step={0.1} hint="Clientes que cancelan cada mes." onChange={(v) => patchScenario({ churnPct: v })} />
      <Slider label="Alza anual del CAC" unit="%" value={a.cacGrowthPct} min={0} max={60} hint="Adquirir más clientes suele costar más cada año." onChange={(v) => patchScenario({ cacGrowthPct: v })} />
      <Toggle label="Detener el crecimiento al agotar el presupuesto" checked={state.capital.limitByBudget} onChange={(limitByBudget) => patch('capital', { limitByBudget })} />
      {d.blended !== null && (
        <div className="callout">
          <p>CAC mezclado de los canales activos: <b>{usd(d.blended)}</b></p>
          <button type="button" className="btn" onClick={() => patchScenario({ cac: Math.min(2500, Math.max(100, Math.round(d.blended ?? a.cac))) })}>Usarlo en el modelo</button>
        </div>
      )}
      <Slider label="Umbral LTV/CAC" unit="x" value={state.thresholds.minLtvCac} min={1} max={10} step={0.5} hint="Referencia interna editable, no una ley universal." onChange={(v) => patch('thresholds', { minLtvCac: v })} />
      <Slider label="Umbral de payback" unit="meses" value={state.thresholds.maxPayback} min={1} max={36} onChange={(v) => patch('thresholds', { maxPayback: v })} />
    </>
  )
}

const SENSITIVITY = [0.5, 1, 1.5, 2, 3]

export function CacCharts() {
  const { state, derived: d } = useStore()
  const a = d.active
  const margin = a.marginPct / 100
  const spendToDate = d.projection.map((r) => r.cumulativeAcquisitionSpend)
  const customersToDate = d.projection.map((_, i) => d.projection.slice(0, i + 1).reduce((sum, r) => sum + r.newCustomers, 0))
  const averageCac = d.projection.map((_, i) => cac(spendToDate[i], customersToDate[i]) ?? 0)

  return (
    <>
      <ul className="figures">
        <li><span>Payback</span><strong>{months(d.unit.payback, 2)}</strong></li>
        <li><span>LTV simplificado</span><strong>{usd(d.unit.ltv)}</strong></li>
        <li><span>LTV/CAC</span><strong>{times(d.unit.ltvCac)}</strong></li>
        <li><span>Clientes financiables con {usdShort(d.budget)}</span><strong>{num(d.unit.affordable)}</strong></li>
        <li><span>Clientes que pide el plan</span><strong>{num(d.plannedCustomers)}</strong></li>
      </ul>
      {isLtvUnreliable(a.churnPct / 100) && <p className="warning"><EvidenceStatusBadge kind="riesgo" /> Con churn cercano a cero el LTV deja de ser creíble. Usa cohortes reales.</p>}

      <ChartFrame
        title="CAC por canal contra objetivo" kind="simulacion" source="embudo por canal" period="mensual" unit="USD por cliente nuevo"
        assumption="incluye presupuesto, comisión del primer año y onboarding"
        legend={Object.values(FAMILY_COLOR).map((f) => ({ label: f.label, color: f.color }))}
        table={{ head: ['Canal', 'CAC', 'Clientes nuevos', 'Gasto', 'Payback'], rows: d.activeChannels.map((r) => [r.input.name, usd(r.cac), num(r.customers, 1), usd(r.spend), months(r.payback, 2)]) }}
      >
        <BarList
          format={(v) => usd(v)} empty="Sin clientes" target={{ value: a.cac, label: 'CAC objetivo' }}
          bars={d.activeChannels.map((r) => ({ id: r.input.id, label: r.input.short, value: r.cac, color: FAMILY_COLOR[r.input.family].color, detail: `${num(r.customers, 1)} clientes al mes` }))}
        />
      </ChartFrame>

      <div className="chart-pair">
        <ChartFrame
          title="Clientes nuevos por canal" kind="simulacion" source="embudo por canal" period="mensual" unit="clientes" assumption="conversión constante"
          table={{ head: ['Canal', 'Clientes nuevos'], rows: d.activeChannels.map((r) => [r.input.name, num(r.customers, 1)]) }}
        >
          <BarList format={(v) => num(v, 1)} bars={d.activeChannels.map((r) => ({ id: r.input.id, label: r.input.short, value: r.customers, color: FAMILY_COLOR[r.input.family].color }))} />
        </ChartFrame>
        <ChartFrame
          title="Evolución del CAC" kind="simulacion" source="modelo" period="36 meses" unit="USD" assumption={`alza de ${a.cacGrowthPct}% por año`}
          legend={[{ label: 'CAC del mes', color: SERIES.blue }, { label: 'CAC promedio acumulado', color: SERIES.orange }]}
          table={{ head: ['Mes', 'CAC del mes', 'Promedio acumulado'], rows: d.projection.map((r, i) => [r.month, usd(r.cac), usd(averageCac[i])]) }}
        >
          <LineChart
            label="Evolución del CAC a 36 meses" format={(v) => usd(v)} height={250} target={{ value: a.cac, label: `Objetivo ${usd(a.cac)}` }}
            series={[
              { id: 'cac', label: 'CAC del mes', color: SERIES.blue, values: d.projection.map((r) => r.cac) },
              { id: 'avg', label: 'Promedio acumulado', color: SERIES.orange, values: averageCac },
            ]}
          />
        </ChartFrame>
      </div>

      <h3>Sensibilidad al CAC</h3>
      <div className="table-wrap" tabIndex={0} role="region" aria-label="Sensibilidad al CAC">
        <table>
          <thead><tr><th scope="col">CAC</th><th scope="col">LTV/CAC</th><th scope="col">Payback</th><th scope="col">Clientes con el presupuesto</th></tr></thead>
          <tbody>
            {SENSITIVITY.map((f) => {
              const value = a.cac * f
              const ltv = simpleLtv(a.arpa, margin, a.churnPct / 100)
              return (
                <tr key={f} className={f === 1 ? 'row-current' : ''}>
                  <th scope="row">{usd(value)}{f === 1 && ' (actual)'}</th><td>{times(ltvToCac(ltv, value))}</td><td>{months(paybackMonths(value, a.arpa, margin), 2)}</td><td>{num(Math.floor(d.budget / value))}</td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
      <p className="note">LTV simplificado: ARPA × margen / churn. Puede sobreestimar si cambian churn, margen, expansión o costos. Umbral interno: {times(state.thresholds.minLtvCac)}.</p>
    </>
  )
}
