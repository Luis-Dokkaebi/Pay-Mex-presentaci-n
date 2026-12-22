import { useState } from 'react'
import { ChartFrame } from '../../components/charts/ChartFrame'
import { NumField, Segmented, Select, Slider, TextField, Toggle } from '../../components/controls'
import { EvidenceStatusBadge } from '../../components/EvidenceStatusBadge'
import { MILESTONE_STATUS, options } from '../../content/labels'
import { termsByPreMoney } from '../../model/capTable'
import { pct, usdShort } from '../../model/format'
import { isMilestoneValidated, missingEvidence, safeEvidenceUrl } from '../../model/milestones'
import { useStore } from '../../state/store'
import type { EvidenceItem, MilestoneStatus, RunwayMilestone } from '../../state/types'

const PLAN_MONTHS = 24
const STATUS_OPTIONS = options(MILESTONE_STATUS)

export function MilestoneControls() {
  const { state, derived: d, patch } = useStore()
  const t = state.tranche
  const terms = termsByPreMoney(t.preMoney, t.amount)
  const before = d.stages.find((s) => s.id === 'inicial')
  const after = d.stages.find((s) => s.id === 'tramo2')
  return (
    <>
      <h2>Segundo tramo</h2>
      <p className="note">Condicionado a hitos técnicos, comerciales, jurídicos y de gobierno. No está comprometido ni es automático.</p>
      <Toggle label="Simularlo en el cap table" checked={t.simulate} onChange={(simulate) => patch('tranche', { simulate })} />
      <Slider label="Monto" unit="M USD" value={t.amount / 1e6} min={0} max={20} step={0.5} onChange={(v) => patch('tranche', { amount: Math.round(v * 1e6) })} />
      <Slider label="Pre-money de esa ronda" unit="M USD" value={t.preMoney / 1e6} min={5} max={300} step={1} hint="El precio puede ser distinto al de la ronda inicial." onChange={(v) => patch('tranche', { preMoney: Math.round(v * 1e6) })} />
      <Segmented label="Quién lo aporta" value={t.buyer} options={[{ value: 'inicial', label: 'Inversionista inicial' }, { value: 'otro', label: 'Otro' }]} onChange={(buyer) => patch('tranche', { buyer })} />
      <Slider label="Fecha objetivo" unit="mes" value={t.targetMonth} min={6} max={36} onChange={(v) => patch('tranche', { targetMonth: v })} />
      <dl className="summary">
        <div><dt>Post-money</dt><dd>{usdShort(terms?.post ?? null)}</dd></div>
        <div><dt>Porcentaje adquirido</dt><dd>{pct(terms?.sold ?? null, 2)}</dd></div>
        <div><dt>Inversionista inicial antes</dt><dd>{pct(before?.cap.initial ?? null, 2)}</dd></div>
        <div><dt>Inversionista inicial después</dt><dd>{after ? pct(after.cap.initial, 2) : 'No simulado'}</dd></div>
      </dl>
    </>
  )
}

export function MilestoneCharts() {
  const { state, derived: d } = useStore()
  const total = state.tranche.conditions.length
  return (
    <>
      <ChartFrame
        title="Hitos hacia la Serie A" kind="objetivo" source="plan editable" period={`${PLAN_MONTHS} meses`} unit="mes de inicio y cierre"
        assumption="la ronda se habilita por evidencia, no por el paso del tiempo"
        table={{ head: ['Hito', 'Inicio', 'Cierre', 'Estado'], rows: state.runway.map((m) => [m.name, m.start, m.end, MILESTONE_STATUS[m.status]]) }}
      >
        <ul className="gantt">{state.runway.map((m) => <GanttRow key={m.id} item={m} />)}</ul>
      </ChartFrame>

      <div className="conditions-head">
        <h3>Condiciones para liberar el segundo tramo</h3>
        <p role="status"><b>{d.conditionsMet} de {total}</b> comprobadas</p>
      </div>
      <p className="note">Elegir “Validado por tercero” no basta. La condición cuenta solo con documento, fecha, responsable y un verificador distinto.</p>
      <ul className="conditions">{state.tranche.conditions.map((c) => <Condition key={c.id} item={c} />)}</ul>
    </>
  )
}

function GanttRow({ item }: { item: RunwayMilestone }) {
  const { patchItem } = useStore()
  const set = (change: Partial<RunwayMilestone>) => patchItem('runway', item.id, change)
  return (
    <li>
      <span className="gantt-name">{item.name}</span>
      <span className="gantt-track" aria-hidden="true">
        <span className={`gantt-bar status-${item.status}`} style={{ left: `${((item.start - 1) / PLAN_MONTHS) * 100}%`, width: `${((item.end - item.start + 1) / PLAN_MONTHS) * 100}%` }} />
      </span>
      <NumField label={`Mes de cierre de ${item.name}`} hideLabel unit="mes" min={item.start} max={PLAN_MONTHS} value={item.end} onChange={(v) => set({ end: v ?? item.start })} />
      <Select label={`Estado de ${item.name}`} hideLabel value={item.status} options={STATUS_OPTIONS} onChange={(status) => set({ status })} />
    </li>
  )
}

function Condition({ item }: { item: EvidenceItem }) {
  const { state, patch } = useStore()
  const [open, setOpen] = useState(false)
  const set = (change: Partial<EvidenceItem>) =>
    patch('tranche', { conditions: state.tranche.conditions.map((c) => (c.id === item.id ? { ...c, ...change } : c)) })
  const valid = isMilestoneValidated(item)
  const missing = missingEvidence(item)
  const url = safeEvidenceUrl(item.evidence)
  const claimed = item.status === 'validado' && !valid
  return (
    <li className={valid ? 'is-valid' : ''}>
      <button type="button" className="condition-head" aria-expanded={open} onClick={() => setOpen((v) => !v)}>
        <span>{item.name}</span>
        <EvidenceStatusBadge kind={valid ? 'verificado' : claimed ? 'riesgo' : 'pendiente'} label={valid ? 'Comprobada' : claimed ? 'Sin comprobar' : MILESTONE_STATUS[item.status]} />
      </button>
      {open && (
        <div className="condition-body">
          <Select label="Estado" value={item.status} options={STATUS_OPTIONS} onChange={(status: MilestoneStatus) => set({ status })} />
          <TextField label="Documento o enlace" value={item.evidence} placeholder="https://" onChange={(evidence) => set({ evidence })} />
          <TextField label="Fecha" type="date" value={item.date} onChange={(date) => set({ date })} />
          <TextField label="Responsable" value={item.owner} onChange={(owner) => set({ owner })} />
          <TextField label="Quién verificó" value={item.verifier} onChange={(verifier) => set({ verifier })} />
          <p className="note">
            {valid ? 'Evidencia completa. ' : missing.length > 0 ? `Falta: ${missing.join(', ')}. ` : claimed ? 'El verificador debe ser distinto del responsable. ' : 'Datos completos; falta marcarla como validada por un tercero. '}
            {url && <a href={url} target="_blank" rel="noopener noreferrer">Abrir evidencia</a>}
          </p>
        </div>
      )}
    </li>
  )
}
