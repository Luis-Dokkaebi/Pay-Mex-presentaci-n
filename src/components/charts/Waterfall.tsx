import { useWidth } from '../hooks'
import { niceTicks } from './scale'

export interface WaterStep { id: string; label: string; from: number; to: number; tone: 'total' | 'up' | 'down' }

const HEIGHT = 250
/** Por debajo de este ancho de columna, los montos omiten el prefijo «US» para no encimarse. */
const NARROW_BAND = 64
const PAD = { top: 22, right: 8, bottom: 44, left: 66 }
const COLOR = { total: '#338ced', up: '#0aac23', down: '#eb6263' }

export function Waterfall({ steps, format, label }: { steps: WaterStep[]; format: (v: number) => string; label: string }) {
  const [ref, width] = useWidth<HTMLDivElement>()
  const ticks = niceTicks(Math.max(...steps.flatMap((s) => [s.from, s.to])))
  const top = ticks[ticks.length - 1]
  const innerW = width - PAD.left - PAD.right
  const innerH = HEIGHT - PAD.top - PAD.bottom
  const y = (v: number) => PAD.top + innerH - (v / top) * innerH
  const band = innerW / steps.length
  const bar = Math.min(46, band * 0.6)
  const amount = (v: number) => (band < NARROW_BAND ? format(v).replace('US$', '$') : format(v))
  return (
    <div ref={ref} className="plot">
      <svg width={width} height={HEIGHT} role="img" aria-label={label}>
        {ticks.map((t) => (
          <g key={t}>
            <line className="grid" x1={PAD.left} x2={width - PAD.right} y1={y(t)} y2={y(t)} />
            <text className="tick" x={PAD.left - 8} y={y(t) + 4} textAnchor="end">{format(t)}</text>
          </g>
        ))}
        {steps.map((s, i) => {
          const cx = PAD.left + band * i + band / 2
          const high = Math.max(s.from, s.to)
          const low = Math.min(s.from, s.to)
          const delta = s.tone === 'total' ? amount(s.to) : `${s.to >= s.from ? '+' : '−'}${amount(Math.abs(s.to - s.from))}`
          return (
            <g key={s.id}>
              <title>{`${s.label}: ${delta}`}</title>
              <rect x={cx - bar / 2} y={y(high)} width={bar} height={Math.max(2, y(low) - y(high))} rx={3} fill={COLOR[s.tone]} />
              {i < steps.length - 1 && <line className="crosshair" x1={cx + bar / 2} x2={cx + band - bar / 2} y1={y(s.to)} y2={y(s.to)} />}
              <text className="end-label" x={cx} y={y(high) - 7} textAnchor="middle">{delta}</text>
              {s.label.split('|').map((line, k) => <text key={line} className={band < NARROW_BAND ? 'tick tick-small' : 'tick'} x={cx} y={HEIGHT - 26 + k * 14} textAnchor="middle">{line}</text>)}
            </g>
          )
        })}
      </svg>
    </div>
  )
}
