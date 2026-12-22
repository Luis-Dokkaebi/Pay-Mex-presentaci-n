import { TextField } from '../../components/controls'
import { EvidenceStatusBadge } from '../../components/EvidenceStatusBadge'
import { IP_CHECKS, KPI_INFO, KPI_ORDER, PITCH_RISKS, REGULATORY_REVIEW } from '../../content/pitch'
import { useStore } from '../../state/store'
import type { KpiRecord } from '../../state/types'
import type { SlideProps } from '../../components/PresentationShell'
import { kpiKind, kpiValue } from './kpis'

const LISTS = [
  { title: 'Riesgos que se vigilan', items: PITCH_RISKS },
  { title: 'Revisión legal pendiente', items: REGULATORY_REVIEW },
  { title: 'Propiedad intelectual', items: IP_CHECKS },
]

export function EvidenceSection({ openAnnex }: Pick<SlideProps, 'openAnnex'>) {
  const { state, derived: d, patch } = useStore()
  return (
    <>
      <p className="lead">Cada cifra con su estado, su fuente y un responsable. Abre una para completarla.</p>
      <ul className="kpi-log">
        {KPI_ORDER.map((id) => {
          const info = KPI_INFO[id]
          const record = state.kpiLog[id]
          const set = (change: Partial<KpiRecord>) => patch('kpiLog', { [id]: { ...record, ...change } })
          return (
            <li key={id}>
              <details>
                <summary>
                  <span className="kpi-name">{info.name}<small>{info.definition}</small></span>
                  <strong>{kpiValue(id, state, d)}</strong>
                  <EvidenceStatusBadge kind={kpiKind(id, state)} label={info.status} />
                  <span className="kpi-source">{record.source || 'Sin fuente'}<small>{record.date || 'Sin fecha'} · {record.owner || 'Sin responsable'}</small></span>
                </summary>
                <div className="kpi-edit">
                  <p>Fórmula: <b>{info.formula}</b></p>
                  <TextField label={`Fuente de ${info.name}`} value={record.source} onChange={(source) => set({ source })} />
                  <TextField label={`Fecha de ${info.name}`} type="date" value={record.date} onChange={(date) => set({ date })} />
                  <TextField label={`Responsable de ${info.name}`} value={record.owner} onChange={(owner) => set({ owner })} />
                </div>
              </details>
            </li>
          )
        })}
      </ul>
      <div className="three-lists">
        {LISTS.map((l) => <section key={l.title}><h3>{l.title}</h3><ul>{l.items.map((x) => <li key={x}>{x}</li>)}</ul></section>)}
      </div>
      <div className="toolbar">
        <button type="button" className="btn" onClick={() => openAnnex('riesgos')}>Ver registro de riesgos</button>
        <button type="button" className="btn" onClick={() => openAnnex('preguntas')}>Ver preguntas difíciles</button>
      </div>
      <p className="note">Una marca, una patente y un secreto industrial son protecciones distintas. Aquí no se publican detalles protegidos.</p>
    </>
  )
}
