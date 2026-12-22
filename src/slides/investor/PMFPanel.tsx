import { ChartFrame } from '../../components/charts/ChartFrame'
import { Cohorts } from '../../components/charts/Cohorts'
import { NumField, Segmented, Select, Slider } from '../../components/controls'
import { EvidenceStatusBadge } from '../../components/EvidenceStatusBadge'
import { options, PMF_STAGE, TRUST } from '../../content/labels'
import { retentionAt } from '../../model/finance'
import { num, pct } from '../../model/format'
import { cohortMatrix, pmfStageIsSupported } from '../../model/pmf'
import { useStore } from '../../state/store'
import type { Answer } from '../../state/types'

const ANSWERS: { value: Answer; label: string }[] = [{ value: 'si', label: 'Sí' }, { value: 'no', label: 'No' }, { value: 'sin-dato', label: 'Sin dato' }]
const QUESTIONS: Record<string, string> = {
  vuelve: '¿El cliente vuelve a usar Pay Mex?', paga: '¿Paga por el producto?', recomienda: '¿Lo recomienda?',
  integra: '¿Lo integra a una operación importante?', aumenta: '¿Aumenta su uso con el tiempo?', recurrente: '¿La necesidad es recurrente?',
}

export function PmfControls() {
  const { state, derived: d, patch, patchScenario } = useStore()
  const p = state.pmf
  const set = (change: Partial<typeof p>) => patch('pmf', change)
  return (
    <>
      <h2>Comportamiento del cliente</h2>
      <Slider label="Retención a 30 días" unit="%" value={p.firstMonthRetentionPct} min={10} max={100} onChange={(v) => set({ firstMonthRetentionPct: v })} />
      <Slider label="Churn mensual" unit="%" value={d.active.churnPct} min={0} max={15} step={0.1} hint="Es el mismo churn que usa el LTV y la proyección de ARR." onChange={(v) => patchScenario({ churnPct: v })} />
      <Slider label="Mejora por cohorte" unit="pp" value={p.cohortGainPp} min={0} max={5} step={0.1} hint="Puntos que gana cada cohorte nueva frente a la anterior." onChange={(v) => set({ cohortGainPp: v })} />
      <Slider label="Clientes que repiten operación" unit="%" value={p.repeatPct} min={0} max={100} onChange={(v) => set({ repeatPct: v })} />
      <Slider label="Conversión de piloto a pagado" unit="%" value={p.pilotPct} min={0} max={100} onChange={(v) => set({ pilotPct: v })} />
      <Slider label="Recomendación" unit="%" value={p.recommendPct} min={0} max={100} onChange={(v) => set({ recommendPct: v })} />
      <Slider label="Pagarían sin versión gratuita" unit="%" value={p.willingToPayPct} min={0} max={100} onChange={(v) => set({ willingToPayPct: v })} />
      <Slider label="Usan más de un módulo" unit="%" value={p.multiModulePct} min={0} max={100} onChange={(v) => set({ multiModulePct: v })} />
    </>
  )
}

export function PmfCharts() {
  const { state, derived: d, patch } = useStore()
  const p = state.pmf
  const churn = d.active.churnPct / 100
  const matrix = cohortMatrix(p, d.active.churnPct)
  const users = state.team.find((t) => t.id === 'activos')?.value
  const supported = pmfStageIsSupported(p.stage, d.goals)
  const setGoal = (id: string, change: Partial<(typeof p.goals)[string]>) =>
    patch('pmf', { goals: { ...p.goals, [id]: { ...p.goals[id], ...change } } })

  return (
    <>
      <ul className="figures">
        <li><span>Metas que cumple la simulación</span><strong>{d.pmf.met} de {d.pmf.total}</strong></li>
        <li><span>Metas con evidencia documental</span><strong>{d.pmf.evidenced} de {d.pmf.total}</strong></li>
        {[1, 3, 6, 12].map((m) => <li key={m}><span>Retención a {[30, 90, 180, 365][[1, 3, 6, 12].indexOf(m)]} días</span><strong>{pct(retentionAt(m, p.firstMonthRetentionPct / 100, churn), 0)}</strong></li>)}
      </ul>
      <div className="stage-row">
        <Select label="Etapa declarada" value={p.stage} options={options(PMF_STAGE)} onChange={(stage) => patch('pmf', { stage })} />
        <p className="warning">
          <EvidenceStatusBadge kind={supported ? 'pendiente' : 'riesgo'} />
          {supported
            ? ` ${users != null ? `${num(users)} usuarios activos reportados no prueban PMF. ` : ''}Hacen falta cohortes, pagos y repetición.`
            : ' No procede: faltan metas con evidencia documental. El puntaje no cambia por elegir esta etapa.'}
        </p>
      </div>

      <ChartFrame
        title="Retención por cohorte" kind="simulacion" source="modelo" period="8 cohortes mensuales" unit="% de clientes activos"
        assumption={`retención inicial de ${p.firstMonthRetentionPct}% y churn de ${d.active.churnPct}%`}
        table={{ head: ['Cohorte', ...matrix[0].map((_, i) => `Mes ${i}`)], rows: matrix.map((row, i) => [`${i + 1}`, ...row.map((v) => (v === null ? '' : pct(v, 0)))]) }}
      >
        <Cohorts matrix={matrix} />
      </ChartFrame>

      <h3>Puntaje de evidencia</h3>
      <p className="note">Cada meta vale un punto y solo cuenta como evidencia si está verificada con documento. Las metas son objetivos internos, pendientes de validar.</p>
      <ul className="goals">
        {d.goals.map((g) => (
          <li key={g.id}>
            <span className={g.met ? 'goal-mark met' : 'goal-mark'} aria-label={g.met ? 'Cumple' : 'No cumple'}>{g.met ? '✓' : '×'}</span>
            <span className="goal-name">{g.label}<small>{num(g.value, 1)}% simulado</small></span>
            <NumField label={`Meta ${g.direction === 'min' ? 'mínima' : 'máxima'}`} unit="%" max={100} step={0.5} value={g.target} onChange={(v) => setGoal(g.id, { target: v ?? 0 })} />
            <Select label="Respaldo" value={p.goals[g.id].evidence} options={options(TRUST)} onChange={(evidence) => setGoal(g.id, { evidence })} />
          </li>
        ))}
      </ul>

      <h3>Validación con clientes</h3>
      <ul className="answers">
        {Object.entries(QUESTIONS).map(([id, q]) => (
          <li key={id}><span>{q}</span><Segmented label={q} value={p.answers[id]} options={ANSWERS} onChange={(v) => patch('pmf', { answers: { ...p.answers, [id]: v } })} /></li>
        ))}
      </ul>
    </>
  )
}
