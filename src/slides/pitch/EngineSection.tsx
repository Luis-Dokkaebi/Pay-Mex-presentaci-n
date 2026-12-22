import { useState } from 'react'
import { Segmented } from '../../components/controls'
import { EvidenceStatusBadge } from '../../components/EvidenceStatusBadge'
import { useStepper } from '../../components/hooks'
import { LAYERS, RUN_STEPS } from '../../content/engine'

type Quote = 'coincide' | 'difiere'
const STEP_DELAY = 1500

export function EngineSection() {
  const [quote, setQuote] = useState<Quote>('difiere')
  const steps = RUN_STEPS.filter((s) => quote === 'difiere' || !s.onlyIfIssue)
  const run = useStepper(steps.length - 1, () => STEP_DELAY)
  const [picked, setPicked] = useState<string | null>(null)
  const activeId = picked ?? steps[run.step].layer
  const active = LAYERS.find((l) => l.id === activeId) ?? LAYERS[0]
  const showStep = (i: number) => { setPicked(null); run.goTo(i) }

  return (
    <>
      <p className="lead">Kiilonova coordina agentes, herramientas y validaciones sobre las operaciones de Pay Mex. No es un chatbot.</p>
      <div className="toolbar">
        <button type="button" className="btn btn-primary" onClick={() => { setPicked(null); run.toggle() }}>{run.playing ? 'Pausar flujo' : run.done ? 'Repetir flujo' : 'Correr el pedido de 500 unidades'}</button>
        <Segmented label="Cantidad en la cotización" value={quote} options={[{ value: 'difiere', label: 'La cantidad no coincide' }, { value: 'coincide', label: 'La cantidad coincide' }]} onChange={(v) => { setQuote(v); showStep(0) }} />
        <EvidenceStatusBadge kind="simulacion" label="Ejemplo sintético" />
      </div>
      <div className="engine">
        <ol className="engine-steps" aria-label="Recorrido del pedido">
          {steps.map((s, i) => (
            <li key={s.text} className={s.onlyIfIssue ? 'detour' : ''}>
              <button type="button" aria-current={i === run.step ? 'step' : undefined} className={i <= run.step ? 'passed' : ''} onClick={() => showStep(i)}><span className="node-box" aria-hidden="true" />{s.text}</button>
            </li>
          ))}
        </ol>
        <div>
          <ul className="layers" aria-label="Capas de Kiilonova">
            {LAYERS.map((l) => (
              <li key={l.id}><button type="button" aria-pressed={l.id === activeId} onClick={() => setPicked(l.id)}><b>{l.name}</b><span>{l.does}</span></button></li>
            ))}
          </ul>
          <p className="layer-detail" aria-live="polite"><b>{active.name}.</b> {active.detail}</p>
        </div>
      </div>
      <p className="warning"><EvidenceStatusBadge kind="hipotesis" label="Arquitectura propuesta" /> Falta comprobar cada componente con repositorio, pruebas, diagramas y despliegues. Rust, Python y C++ son lenguajes. LangChain, LangGraph y ROOT son frameworks. ROOT no se presenta como integrado mientras no se compruebe.</p>
    </>
  )
}
