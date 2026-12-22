import { useWidth } from '../components/hooks'
import { BOTTLENECKS, STAGES, type Lane } from '../content/flow'

export interface Position { type: 'node' | 'break'; index: number }

interface Props {
  compact: boolean
  engine: boolean
  selected: number
  position: Position | null
  onSelect: (index: number) => void
}

const HEIGHT = 316
const LANE_Y: Record<Lane, number> = { mexico: 70, transito: 158, asia: 246 }
const SIDE = 64

const breakAt = (index: number) => BOTTLENECKS.find((b) => b.before === index)

export const TradeMap = (props: Props) => (props.compact ? <VerticalFlow {...props} /> : <CorridorMap {...props} />)

/** Dos carriles (México y Asia): cada cruce muestra dónde se pierde la continuidad. */
function CorridorMap({ engine, selected, position, onSelect }: Props) {
  const [ref, width] = useWidth<HTMLDivElement>(1200)
  const x = (i: number) => SIDE + (i * (width - SIDE * 2)) / (STAGES.length - 1)
  const y = (i: number) => LANE_Y[STAGES[i].lane]
  const middle = (i: number) => ({ left: (x(i - 1) + x(i)) / 2, top: (y(i - 1) + y(i)) / 2 })
  const token = position && (position.type === 'break' ? middle(position.index) : { left: x(position.index), top: y(position.index) })

  return (
    <div ref={ref} className={`corridor ${engine ? 'engine-on' : ''}`} style={{ height: HEIGHT }}>
      <span className="lane lane-mx" style={{ top: LANE_Y.mexico }}>México, mercado inicial</span>
      <span className="lane lane-as" style={{ top: LANE_Y.asia }}>Asia, corredor prioritario</span>
      <div className="engine-band" style={{ top: LANE_Y.transito }}><span>Kiilonova coordina</span></div>
      <svg width={width} height={HEIGHT} aria-hidden="true">
        {STAGES.map((s, i) => <line key={s.id} className="engine-link" x1={x(i)} x2={x(i)} y1={y(i)} y2={LANE_Y.transito} />)}
        {STAGES.slice(1).map((s, k) => {
          const i = k + 1
          const bend = (x(i) - x(k)) / 2
          return (
            <path
              key={s.id} pathLength={100} className={breakAt(i) ? 'link link-broken' : 'link'}
              d={`M${x(k)} ${y(k)}C${x(k) + bend} ${y(k)} ${x(i) - bend} ${y(i)} ${x(i)} ${y(i)}`}
            />
          )
        })}
      </svg>
      {STAGES.map((s, i) => (
        <button
          key={s.id} type="button" className={`node node-${s.lane}`} style={{ left: x(i), top: y(i) }}
          aria-pressed={selected === i} onClick={() => onSelect(i)}
        >
          <span className="node-box" aria-hidden="true" />
          <span className="node-name">{s.name}</span>
        </button>
      ))}
      {BOTTLENECKS.map((b) => (
        <button
          key={b.id} type="button" className="chip-n on-map" style={middle(b.before)}
          title={b.name} aria-label={`Cuello de botella ${b.n}: ${b.name}${engine ? ', conectado por Kiilonova' : ''}`}
          onClick={() => onSelect(b.before)}
        >
          {engine ? '✓' : b.n}
        </button>
      ))}
      {token && <span className={`token ${position?.type === 'break' ? 'token-stuck' : ''}`} style={{ transform: `translate(${token.left}px, ${token.top}px)` }} />}
    </div>
  )
}

function VerticalFlow({ engine, selected, position, onSelect }: Props) {
  return (
    <ol className={`vflow ${engine ? 'engine-on' : ''}`}>
      {STAGES.map((s, i) => {
        const broken = breakAt(i)
        const stuckHere = position?.type === 'break' && position.index === i
        return (
          <li key={s.id}>
            {broken && (
              <p className={`vbreak ${stuckHere ? 'is-stuck' : ''}`}>
                <span className="chip-n">{engine ? '✓' : broken.n}</span>{broken.name}
              </p>
            )}
            <button type="button" aria-pressed={selected === i && !stuckHere} onClick={() => onSelect(i)}>
              <span className="node-box" aria-hidden="true" />{s.name}
              <small>{s.lane === 'asia' ? 'Asia' : s.lane === 'transito' ? 'En tránsito' : 'México'}</small>
            </button>
          </li>
        )
      })}
    </ol>
  )
}
