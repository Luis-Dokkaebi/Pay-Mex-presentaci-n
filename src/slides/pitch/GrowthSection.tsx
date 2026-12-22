import { useState } from 'react'
import { ChartFrame } from '../../components/charts/ChartFrame'
import { LineChart } from '../../components/charts/LineChart'
import { SERIES } from '../../components/charts/scale'
import { Select, Slider } from '../../components/controls'
import { EvidenceStatusBadge } from '../../components/EvidenceStatusBadge'
import { options, SCENARIOS } from '../../content/labels'
import { PMF_EVIDENCE } from '../../content/pitch'
import { compareChannels, type ChannelComparison } from '../../model/channels'
import { SCENARIO_IDS } from '../../model/derive'
import { months, num, pct, times, usd, usdShort } from '../../model/format'
import { retentionCurve, type PmfEvidence } from '../../model/pmf'
import { useStore } from '../../state/store'
import type { PanelId } from '../Slide05InvestorSimulator'

const SCENARIO_COLOR = { conservador: SERIES.orange, base: SERIES.blue, acelerado: SERIES.aqua }
const LEVELS = Object.keys(PMF_EVIDENCE) as PmfEvidence[]
const COHORT = 100
const COHORT_MONTHS = 13
const ROW: Record<ChannelComparison['id'], { label: string; format: (v: number | null) => string; why: string }> = {
  cac: { label: 'CAC', format: (v) => usd(v), why: 'consigue clientes más baratos' },
  conversion: { label: 'De lead a cliente', format: (v) => pct(v), why: 'convierte más leads' },
  cycle: { label: 'Tiempo de cierre', format: (v) => `${num(v)} días`, why: 'cierra más rápido' },
  arpa: { label: 'Ingreso anual por cliente', format: (v) => usd(v), why: 'deja más ingreso por cliente' },
  retention: { label: 'Retención a 6 meses', format: (v) => pct(v, 0), why: 'retiene mejor' },
  margin: { label: 'Margen bruto', format: (v) => pct(v, 0), why: 'deja más margen' },
  payback: { label: 'Payback', format: (v) => months(v), why: 'recupera antes el gasto' },
}

export function GrowthSection({ onDetail }: { onDetail: (panel: PanelId) => void }) {
  const { state, derived: d, update, patch, patchScenario } = useStore()
  const a = d.active
  const project = state.team.find((t) => t.id === 'proyecto')
  const retained = retentionCurve(state.pmf, a.churnPct, COHORT_MONTHS)
  const retainedMrr = retained.map((r) => r * COHORT * a.arpa)

  return (
    <>
      <ul className="streams">
        <li><span>Suscripciones y licencias</span><strong>{usdShort(d.last.arr)}</strong><small>ARR al mes 36</small><EvidenceStatusBadge kind="simulacion" /></li>
        <li><span>Proyectos y servicios</span><strong>{usdShort(project?.value ?? null)}</strong><small>pago durante cinco meses, no es ARR</small><EvidenceStatusBadge kind={project?.level ?? 'pendiente'} /></li>
        <li><span>Transacciones</span><strong>{usdShort(d.transactionIncome)}</strong><small>ingreso bruto ilustrativo, no es ARR</small><EvidenceStatusBadge kind="simulacion" /></li>
      </ul>

      <div className="pitch-split controls-first">
        <section className="stack-controls">
          <Select label="Escenario activo" value={state.scenarioId} options={options(SCENARIOS)} onChange={(scenarioId) => update((s) => ({ ...s, scenarioId }))} />
          <Slider label="Clientes nuevos por mes, primer año" value={a.newPerMonthY1} min={0} max={60} step={0.1} onChange={(v) => patchScenario({ newPerMonthY1: v })} />
          <Slider label="Ingreso mensual por cliente" unit="USD" value={a.arpa} min={20} max={1000} step={5} onChange={(v) => patchScenario({ arpa: v })} />
          <Slider label="Expansión de ingreso en el año 2" unit="USD" value={a.arpaStepY2} min={0} max={300} step={5} onChange={(v) => patchScenario({ arpaStepY2: v })} />
          <Slider label="Contratos Kiilonova al mes 36" value={a.contractsM36} min={0} max={60} onChange={(v) => patchScenario({ contractsM36: v })} />
          <Slider label="Costo por cliente nuevo" unit="USD" value={a.cac} min={50} max={3000} step={10} hint="CAC = gasto atribuible de ventas y marketing / clientes nuevos." onChange={(v) => patchScenario({ cac: v })} />
          <Slider label="Bajas al mes" unit="%" value={a.churnPct} min={0} max={15} step={0.1} hint="Es el churn mensual del modelo." onChange={(v) => patchScenario({ churnPct: v })} />
          <Slider label="Margen de cada cliente" unit="%" value={a.marginPct} min={5} max={95} onChange={(v) => patchScenario({ marginPct: v })} />
        </section>
        <section>
          <ChartFrame
            title="ARR en tres escenarios" kind="simulacion" source="modelo" period="36 meses" unit="USD" assumption="solo ingresos recurrentes"
            legend={SCENARIO_IDS.map((id) => ({ label: SCENARIOS[id], color: SCENARIO_COLOR[id] }))}
            table={{ head: ['Mes', ...SCENARIO_IDS.map((id) => SCENARIOS[id])], rows: [12, 24, 36].map((m) => [m, ...SCENARIO_IDS.map((id) => usdShort(d.projections[id][m - 1].arr))]) }}
          >
            <LineChart
              label="ARR mensual por escenario" format={usdShort} height={260}
              series={SCENARIO_IDS.map((id) => ({ id, label: SCENARIOS[id], color: SCENARIO_COLOR[id], values: d.projections[id].map((r) => r.arr), muted: id !== state.scenarioId }))}
            />
          </ChartFrame>
          <ul className="figures">
            <li><span>MRR al mes 36</span><strong>{usdShort(d.last.mrr)}</strong></li>
            <li><span>LTV/CAC</span><strong>{times(d.unit.ltvCac)}</strong></li>
            <li><span>Payback</span><strong>{months(d.unit.payback, 2)}</strong></li>
            <li><span>CAC ponderado de canales</span><strong>{usd(d.blended)}</strong></li>
          </ul>
          <p className="toolbar"><button type="button" className="link" onClick={() => onDetail('arr')}>Abrir detalle de ARR</button> <button type="button" className="link" onClick={() => onDetail('cac')}>Abrir detalle de CAC</button></p>
        </section>
      </div>

      <div className="pitch-split">
        <section>
          <h3>Product-Market Fit</h3>
          <ol className="pmf-levels" aria-label="Estado de evidencia">
            {LEVELS.map((l) => <li key={l} aria-current={l === d.pmfEvidence ? 'step' : undefined}>{PMF_EVIDENCE[l]}</li>)}
          </ol>
          <p className="note">{d.pmf.evidenced} de {d.pmf.total} metas tienen documento. Cumplir metas en la simulación no cambia este estado, y una sola métrica no lo valida.</p>
          <ChartFrame
            title={`MRR retenido de ${COHORT} clientes`} kind="simulacion" source="modelo" period="12 meses desde el alta" unit="USD al mes" assumption={`retención inicial de ${state.pmf.firstMonthRetentionPct}% y ${a.churnPct}% de bajas`}
            table={{ head: ['Mes', 'Clientes activos', 'MRR'], rows: retained.map((r, i) => [i, num(r * COHORT, 0), usd(retainedMrr[i])]) }}
          >
            <LineChart label="MRR retenido por mes" format={usdShort} height={200} firstMonth={0} series={[{ id: 'mrr', label: 'MRR', color: SERIES.blue, values: retainedMrr }]} />
          </ChartFrame>
          <Slider label="Operaciones por cliente al mes" value={state.pmf.opsPerMonth} min={0} max={30} step={0.5} onChange={(v) => patch('pmf', { opsPerMonth: v })} />
          <p className="note">Con {num(d.last.customers)} clientes al mes 36 serían {num(d.last.customers * state.pmf.opsPerMonth)} operaciones mensuales.</p>
          <button type="button" className="link" onClick={() => onDetail('pmf')}>Abrir cohortes y evidencia</button>
        </section>
        <ChannelDuel onDetail={onDetail} />
      </div>
    </>
  )
}

function ChannelDuel({ onDetail }: { onDetail: (panel: PanelId) => void }) {
  const { state, derived: d } = useStore()
  const [first, setFirst] = useState('referidos')
  const [second, setSecond] = useState('directa')
  const find = (id: string) => d.channelResults.find((r) => r.input.id === id) ?? d.channelResults[0]
  const [a, b] = [find(first), find(second)]
  const rows = compareChannels(a, b)
  const names = state.channels.map((c) => ({ value: c.id, label: c.name }))
  const reasons = (side: 'a' | 'b') => rows.filter((r) => r.better === side).map((r) => ROW[r.id].why).join(', ')
  return (
    <section>
      <h3>Product-Channel Fit: compara dos canales</h3>
      <div className="field-grid">
        <Select label="Primer canal" value={first} options={names} onChange={setFirst} />
        <Select label="Segundo canal" value={second} options={names} onChange={setSecond} />
      </div>
      <div className="table-wrap" tabIndex={0} role="region" aria-label="Comparación de canales">
        <table className="duel">
          <thead><tr><th scope="col">Métrica</th><th scope="col">{a.input.short}</th><th scope="col">{b.input.short}</th></tr></thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.id}><th scope="row">{ROW[r.id].label}</th><td className={r.better === 'a' ? 'wins' : ''}>{ROW[r.id].format(r.a)}</td><td className={r.better === 'b' ? 'wins' : ''}>{ROW[r.id].format(r.b)}</td></tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="duel-text" aria-live="polite">
        {first === second ? 'Elige dos canales distintos.' : <>
          {reasons('a') && <><b>{a.input.name}</b> {reasons('a')}. </>}
          {reasons('b') && <><b>{b.input.name}</b> {reasons('b')}.</>}
        </>}
      </p>
      <p className="note">Son supuestos editables. Antes de escalar o cerrar un canal hacen falta gasto y clientes reales.</p>
      <button type="button" className="link" onClick={() => onDetail('canales')}>Abrir embudo de los nueve canales</button>
    </section>
  )
}
