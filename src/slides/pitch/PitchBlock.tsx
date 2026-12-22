import { useState } from 'react'
import { EvidenceStatusBadge } from '../../components/EvidenceStatusBadge'
import { Modal } from '../../components/Modal'
import type { SlideProps } from '../../components/PresentationShell'
import { LEGEND, NOTES } from '../../content/pitch'
import { num } from '../../model/format'
import { useStore } from '../../state/store'
import type { PanelId } from '../Slide05InvestorSimulator'
import { CapitalSection } from './CapitalSection'
import { EngineSection } from './EngineSection'
import { EvidenceSection } from './EvidenceSection'
import { GrowthSection } from './GrowthSection'
import { OfferHeader } from './OfferHeader'
import { OperationsSection } from './OperationsSection'
import { PrintSummary } from './PrintSummary'
import { RoundsSection } from './RoundsSection'
import { ScaleSection } from './ScaleSection'

const SECTIONS = {
  capital: 'Oferta y capital',
  rondas: 'Segundo tramo y Serie A',
  crecimiento: 'Clientes y ARR',
  escala: 'Escala México-China',
  operaciones: 'Operaciones',
  motor: 'Motor Kiilonova',
  evidencia: 'Evidencia',
}
type SectionId = keyof typeof SECTIONS

/** Espacios duros: la cifra nunca se separa de su unidad al cambiar de línea. */
const millions = (amount: number) => `USD\u00a0${num(amount / 1e6, amount % 1e6 ? 1 : 0)}\u00a0${amount === 1e6 ? 'millón' : 'millones'}`

interface Props extends Pick<SlideProps, 'openAnnex'> {
  onDetail: (panel: PanelId) => void
}

export function PitchBlock({ openAnnex, onDetail }: Props) {
  const { state, reset } = useStore()
  const [section, setSection] = useState<SectionId>('capital')
  const [showNotes, setShowNotes] = useState(false)
  return (
    <section className="pitch" aria-label="Propuesta de inversión">
      <div className="pitch-head">
        <h1>{millions(state.capital.investment)} para demostrar escala. Otros {millions(state.tranche.amount)} sujetos a evidencia</h1>
        <div className="sim-actions">
          <button type="button" className="btn" onClick={() => setShowNotes(true)}>Notas del presentador</button>
          <button type="button" className="btn" onClick={() => window.print()}>Imprimir resumen</button>
          <button type="button" className="btn" onClick={reset}>Restablecer escenario</button>
        </div>
      </div>

      <OfferHeader onConditions={() => onDetail('hitos')} />

      <div className="sim-tabs" role="tablist" aria-label="Temas de la propuesta">
        {(Object.keys(SECTIONS) as SectionId[]).map((id) => (
          <button key={id} type="button" role="tab" id={`tema-${id}`} aria-controls="pitch-panel" aria-selected={id === section} onClick={() => setSection(id)}>{SECTIONS[id]}</button>
        ))}
      </div>
      <div className="pitch-panel" id="pitch-panel" role="tabpanel" aria-labelledby={`tema-${section}`}>
        {section === 'capital' && <CapitalSection />}
        {section === 'rondas' && <RoundsSection />}
        {section === 'crecimiento' && <GrowthSection onDetail={onDetail} />}
        {section === 'escala' && <ScaleSection />}
        {section === 'operaciones' && <OperationsSection />}
        {section === 'motor' && <EngineSection />}
        {section === 'evidencia' && <EvidenceSection openAnnex={openAnnex} />}
      </div>

      <ul className="evidence-legend" aria-label="Cómo leer las cifras">
        {LEGEND.map((l) => <li key={l.kind}><EvidenceStatusBadge kind={l.kind} label={l.label} /></li>)}
      </ul>
      <div className="pitch-close">
        <p><b>PAY MEX:</b> infraestructura comercial y financiera para conectar mercados.</p>
        <p><b>KIILONOVA:</b> inteligencia semántica para coordinar y verificar operaciones.</p>
        <p><b>El objetivo:</b> convertir comercio fragmentado en operaciones medibles, repetibles y escalables.</p>
      </div>

      {showNotes && (
        <Modal title="Notas del presentador" onClose={() => setShowNotes(false)}>
          <div className="qa">{NOTES.map((n, i) => <details key={n.title} open={i === 0}><summary>{n.title}</summary><p>{n.text}</p></details>)}</div>
        </Modal>
      )}
      <PrintSummary />
    </section>
  )
}
