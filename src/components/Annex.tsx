import { DATA_REQUESTS, FORMULAS, GOVERNANCE, KNOWN_LIMITS, QUESTIONS, RISKS } from '../content/annex'
import { options, SCENARIOS, TRUST } from '../content/labels'
import { usd } from '../model/format'
import { useStore } from '../state/store'
import { DataTable } from './charts/ChartFrame'
import { NumField, Segmented, Select } from './controls'
import { EvidenceStatusBadge } from './EvidenceStatusBadge'
import { Modal } from './Modal'

export type AnnexTab = 'preguntas' | 'riesgos' | 'metodologia' | 'datos'

const TABS: { value: AnnexTab; label: string }[] = [
  { value: 'preguntas', label: 'Preguntas difíciles' },
  { value: 'riesgos', label: 'Riesgos y gobierno' },
  { value: 'metodologia', label: 'Metodología' },
  { value: 'datos', label: 'Datos del equipo' },
]

export function Annex({ tab, onTab, onClose }: { tab: AnnexTab; onTab: (t: AnnexTab) => void; onClose: () => void }) {
  return (
    <Modal title="Anexo" wide onClose={onClose}>
      <Segmented label="Sección del anexo" value={tab} options={TABS} onChange={onTab} />
      {tab === 'preguntas' && <Questions />}
      {tab === 'riesgos' && <RiskRegister />}
      {tab === 'metodologia' && <Methodology />}
      {tab === 'datos' && <TeamData />}
    </Modal>
  )
}

const Questions = () => (
  <div className="qa">
    {QUESTIONS.map(({ q, a }) => <details key={q}><summary>{q}</summary><p>{a}</p></details>)}
  </div>
)

const RiskRegister = () => (
  <>
    <p className="note"><EvidenceStatusBadge kind="hipotesis" label="Evaluación inicial, por validar" /> Responsable de cada riesgo: por asignar.</p>
    <DataTable
      head={['Riesgo', 'Probabilidad', 'Impacto', 'Mitigación', 'Evidencia requerida']}
      rows={RISKS.map((r) => [r.name, r.probability, r.impact, r.mitigation, r.evidence])}
    />
    <h3>Gobierno que acompaña la inversión</h3>
    <ul className="columns">{GOVERNANCE.map((g) => <li key={g}>{g}</li>)}</ul>
  </>
)

function Methodology() {
  const { state } = useStore()
  const a = state.scenarios[state.scenarioId]
  return (
    <>
      {FORMULAS.map((group) => (
        <section key={group.group}>
          <h3>{group.group}</h3>
          <dl className="formulas">
            {group.items.map((f) => (
              <div key={f.name}><dt>{f.name}</dt><dd><code>{f.formula}</code>{f.note && <small>{f.note}</small>}</dd></div>
            ))}
          </dl>
        </section>
      ))}
      <h3>Supuestos activos: escenario {SCENARIOS[state.scenarioId].toLowerCase()}</h3>
      <DataTable
        head={['Supuesto', 'Valor', 'Estado']}
        rows={[
          ['ARPA años 1, 2 y 3', [a.arpa, a.arpa + a.arpaStepY2, a.arpa + a.arpaStepY2 + a.arpaStepY3].map((v) => usd(v)).join(' / '), 'Simulación'],
          ['Clientes nuevos por mes, años 1, 2 y 3', [a.newPerMonthY1, a.newPerMonthY2, a.newPerMonthY3].join(' / '), 'Simulación'],
          ['Churn mensual', `${a.churnPct}%`, 'Simulación'],
          ['Margen bruto', `${a.marginPct}%`, 'Simulación'],
          ['CAC y alza anual', `${usd(a.cac)} / ${a.cacGrowthPct}%`, 'Simulación'],
          ['Contratos Kiilonova al mes 36', `${a.contractsM36} × ${usd(a.contractPrice)} al mes`, 'Simulación'],
        ]}
      />
      <h3>Límites conocidos</h3>
      <ul>{KNOWN_LIMITS.map((l) => <li key={l}>{l}</li>)}</ul>
    </>
  )
}

function TeamData() {
  const { state, patchItem } = useStore()
  return (
    <>
      <p className="note">Captura aquí las cifras reales. Quedan solo en este navegador. No escribas nombres de clientes ni datos personales.</p>
      <ul className="team-data">
        {state.team.map((t) => (
          <li key={t.id}>
            <div><strong>{t.label}</strong>{t.note && <small>{t.note}</small>}</div>
            <NumField
              label={t.label} hideLabel value={t.value} max={t.unit === 'pct' ? 100 : 1e10}
              unit={t.unit === 'usd' ? 'USD' : t.unit === 'pct' ? '%' : undefined}
              onChange={(value) => patchItem('team', t.id, { value, level: value === null ? 'pendiente' : t.level === 'pendiente' ? 'reportado' : t.level })}
            />
            <Select label={`Nivel de confianza: ${t.label}`} hideLabel value={t.level} options={options(TRUST)} onChange={(level) => patchItem('team', t.id, { level })} />
          </li>
        ))}
      </ul>
      <h3>Documentos que sustituyen supuestos</h3>
      <ul className="columns">{DATA_REQUESTS.map((d) => <li key={d}>{d}</li>)}</ul>
    </>
  )
}
