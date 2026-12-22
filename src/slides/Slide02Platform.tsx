import { useMemo, useState } from 'react'
import type { SlideProps } from '../components/PresentationShell'
import { Segmented } from '../components/controls'
import { EvidenceStatusBadge } from '../components/EvidenceStatusBadge'
import { useStepper } from '../components/hooks'
import { PHASES, RUN_CASE, RUN_STEPS } from '../content/agentRun'
import { BOTTLENECKS } from '../content/flow'
import { REGULATORY_NOTE } from '../content/modules'
import type { Horizon } from '../state/types'
import { AgentGraph } from './AgentGraph'
import { ModulePanel } from './ModulePanel'

const SPEEDS = { '1': 1500, '2': 750, '4': 375 }
type Speed = keyof typeof SPEEDS
type Side = 'bitacora' | 'modulo'

const HORIZONS: { value: Horizon; label: string }[] = [
  { value: 'hoy', label: 'Hoy' }, { value: 'doce', label: 'Próximos 12 meses' }, { value: 'vision', label: 'Largo plazo' },
]

export function Slide02Platform({ openAnnex }: SlideProps) {
  const [speed, setSpeed] = useState<Speed>('2')
  const [side, setSide] = useState<Side>('bitacora')
  const [moduleId, setModuleId] = useState('trade')
  const [horizon, setHorizon] = useState<Horizon>('hoy')
  const [released, setReleased] = useState(false)
  const run = useStepper(RUN_STEPS.length, () => SPEEDS[speed])

  const log = useMemo(() => RUN_STEPS.slice(0, run.step), [run.step])
  const current = log.at(-1)
  const doneBy = (id: string) => log.filter((s) => s.bottleneckId === id).length

  const start = () => { setReleased(false); setSide('bitacora'); run.toggle() }
  const restart = () => { setReleased(false); run.restart() }
  const pickModule = (id: string) => { setModuleId(id); setSide('modulo') }

  return (
    <>
      <div className="intro">
        <h1>Pay Mex: infraestructura para conectar comercio, capital y ejecución.</h1>
        <p className="lead">
          Seis módulos operan el negocio. Kiilonova coordina a los agentes que destraban cada cuello de botella y deja la
          decisión final a una persona.
        </p>
      </div>

      <div className="toolbar">
        <button type="button" className="btn btn-primary" onClick={start}>
          {run.playing ? 'Pausar' : run.done ? 'Iniciar de nuevo' : run.step > 0 ? 'Continuar' : 'Iniciar agentes'}
        </button>
        <button type="button" className="btn" disabled={run.done} onClick={() => { setSide('bitacora'); run.advance() }}>Paso</button>
        <button type="button" className="btn" disabled={run.step === 0} onClick={restart}>Reiniciar</button>
        <Segmented label="Velocidad" value={speed} onChange={setSpeed} options={[{ value: '1', label: '1x' }, { value: '2', label: '2x' }, { value: '4', label: '4x' }]} />
        <output className="counter" aria-label="Paso actual">{run.step}/{RUN_STEPS.length}</output>
        <EvidenceStatusBadge kind="simulacion" label="Demo sintética" />
        <span className="spacer" />
        <Segmented label="Horizonte de los módulos" value={horizon} onChange={setHorizon} options={HORIZONS} />
      </div>

      <div className="agents-layout">
        <ol className="bottlenecks" aria-label="Cuellos de botella">
          {BOTTLENECKS.map((b) => {
            const done = doneBy(b.id)
            const active = current?.bottleneckId === b.id && !run.done
            const status = done === 0 ? 'Atorado' : done < PHASES.length ? PHASES[done - 1] : released ? 'Liberado (demo)' : 'Listo para autorizar'
            const tone = done === 0 ? 'stuck' : done < PHASES.length ? 'working' : 'ready'
            return (
              <li key={b.id} className={`bottleneck is-${tone} ${active ? 'is-active' : ''}`}>
                <button type="button" onClick={() => pickModule(b.moduleId)}>
                  <span className="chip-n">{tone === 'ready' ? '✓' : b.n}</span>
                  <span className="bottleneck-name">{b.name}</span>
                  <span className="bottleneck-status">{status}</span>
                  <span className="phases" aria-hidden="true">{PHASES.map((p, i) => <i key={p} className={i < done ? 'on' : ''} />)}</span>
                </button>
              </li>
            )
          })}
        </ol>

        <div className="graph-panel">
          <p className="graph-now" aria-live="polite">
            {current && !run.done ? <><strong>{current.agentId}</strong> {current.phase}: {current.text}</>
              : run.done ? 'Seis propuestas listas. Ninguna se ejecuta sin autorización.' : RUN_CASE}
          </p>
          <AgentGraph steps={log} current={run.done ? undefined : current} selected={side === 'modulo' ? moduleId : null} horizon={horizon} onSelect={pickModule} />
        </div>

        <aside className="side-panel">
          <Segmented label="Panel lateral" value={side} onChange={setSide} options={[{ value: 'bitacora', label: 'Bitácora' }, { value: 'modulo', label: 'Módulo' }]} />
          {side === 'modulo' ? <ModulePanel id={moduleId} horizon={horizon} onPick={setModuleId} /> : (
            <>
              {run.done && (
                <div className="approval">
                  <p>{released ? 'Una persona autorizó las seis propuestas. La demo no movió dinero ni mercancía.' : 'Los agentes proponen. Una persona autoriza.'}</p>
                  {!released && <button type="button" className="btn btn-primary" onClick={() => setReleased(true)}>Autorizar como responsable</button>}
                </div>
              )}
              {log.length === 0 ? <p className="empty">Sin eventos. Inicia los agentes o avanza por pasos.</p> : (
                <ol className="log" reversed tabIndex={0} role="region" aria-label="Bitácora de agentes">
                  {[...log].reverse().map((s, i) => (
                    <li key={log.length - i}>
                      <span className="log-n">{log.length - i}</span>
                      <div><strong>{s.agentId}</strong> <EvidenceStatusBadge kind={s.kind} /><p>{s.text}</p></div>
                    </li>
                  ))}
                </ol>
              )}
            </>
          )}
        </aside>
      </div>

      <footer className="slide-foot">
        <p>{REGULATORY_NOTE} Los agentes son categorías de diseño, no despliegues en producción.</p>
        <button type="button" className="btn" onClick={() => openAnnex('riesgos')}>Ver riesgos</button>
      </footer>
    </>
  )
}
