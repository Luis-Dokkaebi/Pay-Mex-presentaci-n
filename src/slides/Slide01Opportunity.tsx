import { useMemo, useState } from 'react'
import type { SlideProps } from '../components/PresentationShell'
import { Segmented } from '../components/controls'
import { useMediaQuery, useStepper } from '../components/hooks'
import { BOTTLENECKS, STAGES, type View } from '../content/flow'
import { TradeMap, type Position } from './TradeMap'

const NODE_DELAY = 750
const BREAK_DELAY = 1700

function buildRoute(engine: boolean): Position[] {
  return STAGES.flatMap((_, i): Position[] => {
    const broken = BOTTLENECKS.find((b) => b.before === i)
    return broken && !engine ? [{ type: 'break', index: i }, { type: 'node', index: i }] : [{ type: 'node', index: i }]
  })
}

export function Slide01Opportunity({ goTo }: SlideProps) {
  const [view, setView] = useState<View>('pyme')
  const [engine, setEngine] = useState(false)
  const [picked, setPicked] = useState(2)
  const compact = useMediaQuery('(max-width: 900px)')
  const route = useMemo(() => buildRoute(engine), [engine])
  const run = useStepper(route.length - 1, (s) => (route[s]?.type === 'break' ? BREAK_DELAY : NODE_DELAY))

  const started = run.playing || run.step > 0
  const position = started ? route[Math.min(run.step, route.length - 1)] : null
  const selected = position ? position.index : picked
  const stage = STAGES[selected]
  const stuck = position?.type === 'break' ? BOTTLENECKS.find((b) => b.before === position.index) : undefined

  const select = (index: number) => { run.restart(); setPicked(index) }

  return (
    <>
      <div className="intro">
        <h1>El comercio se rompe entre un paso y el siguiente.</h1>
        <p className="lead">
          Las empresas no pierden dinero solo por falta de software. Lo pierden porque proveedores, documentos, pagos y
          decisiones no trabajan como una sola operación.
        </p>
      </div>

      <div className="toolbar">
        <Segmented label="Tipo de empresa" value={view} onChange={setView} options={[{ value: 'pyme', label: 'Vista pyme' }, { value: 'corporativo', label: 'Vista corporativo' }]} />
        <button type="button" className="btn btn-primary" onClick={run.toggle}>
          {run.playing ? 'Pausar' : run.done ? 'Repetir operación' : 'Ver operación completa'}
        </button>
        <button type="button" className="btn" aria-pressed={engine} onClick={() => { run.restart(); setEngine((v) => !v) }}>
          {engine ? 'Ocultar motor Kiilonova' : 'Ver motor Kiilonova'}
        </button>
      </div>

      <TradeMap compact={compact} engine={engine} selected={selected} position={position} onSelect={select} />

      <section className={`stage-detail ${stuck ? 'is-stuck' : ''}`} aria-live="polite">
        {stuck ? (
          <>
            <div className="stage-title">
              <span className="chip-n">{stuck.n}</span>
              <h2>{stuck.name}</h2>
            </div>
            <p>{stuck.effect}</p>
          </>
        ) : (
          <>
            <div className="stage-title"><h2>{stage.name}</h2><p>{stage.example[view]}</p></div>
            <div><h3>Problema</h3><p>{stage.problem}</p></div>
            <div><h3>Trabajo manual hoy</h3><p>{stage.manual}</p></div>
            <div><h3>Función de Pay Mex</h3><p>{stage.payMex}</p></div>
          </>
        )}
      </section>

      <ol className="break-list" aria-label="Cuellos de botella">
        {BOTTLENECKS.map((b) => (
          <li key={b.id} className={stuck?.id === b.id ? 'is-stuck' : ''}>
            <button type="button" onClick={() => select(b.before)}>
              <span className="chip-n" aria-hidden="true">{b.n}</span>
              <span><strong>{b.name}</strong><small>{b.effect}</small></span>
            </button>
          </li>
        ))}
      </ol>

      <footer className="slide-foot">
        <p>Seis cuellos de botella, una misma causa: nadie coordina la operación completa. Ejemplos ilustrativos.</p>
        <button type="button" className="btn btn-primary" onClick={() => goTo(1)}>Ver cómo se resuelven</button>
      </footer>
    </>
  )
}
