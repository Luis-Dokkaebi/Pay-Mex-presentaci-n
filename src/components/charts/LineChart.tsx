import { useState } from 'react'
import { useWidth } from '../hooks'
import { niceTicks } from './scale'

export interface LineSeries {
  id: string
  label: string
  color: string
  values: number[]
  muted?: boolean
}

interface Props {
  series: LineSeries[]
  format: (v: number) => string
  target?: { value: number; label: string }
  height?: number
  /** Mes que representa el primer valor: 0 cuando la serie arranca en el alta. */
  firstMonth?: number
  label: string
}

const PAD = { top: 14, right: 78, bottom: 26, left: 66 }
const LABEL_GAP = 15

export function LineChart({ series, format, target, height = 240, firstMonth = 1, label }: Props) {
  const [ref, width] = useWidth<HTMLDivElement>()
  const [hover, setHover] = useState<number | null>(null)
  const count = series[0].values.length
  const ticks = niceTicks(Math.max(target?.value ?? 0, ...series.flatMap((s) => s.values)))
  const top = ticks[ticks.length - 1]
  const innerW = Math.max(60, width - PAD.left - PAD.right)
  const innerH = height - PAD.top - PAD.bottom
  const x = (i: number) => PAD.left + (i / (count - 1)) * innerW
  const y = (v: number) => PAD.top + innerH - (v / top) * innerH
  const path = (values: number[]) => values.map((v, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)} ${y(v).toFixed(1)}`).join('')

  const ends = series
    .map((s) => ({ s, y: y(s.values[count - 1]) }))
    .sort((a, b) => a.y - b.y)
    .reduce<{ s: LineSeries; y: number; labelY: number }[]>((acc, e) => {
      const previous = acc.at(-1)
      return [...acc, { ...e, labelY: previous ? Math.max(e.y, previous.labelY + LABEL_GAP) : e.y }]
    }, [])

  const pick = (clientX: number, box: DOMRect) => {
    const i = Math.round(((clientX - box.left - PAD.left) / innerW) * (count - 1))
    setHover(Math.min(count - 1, Math.max(0, i)))
  }

  return (
    <div ref={ref} className="plot">
      <svg
        width={width} height={height} role="img" aria-label={label} tabIndex={0}
        onPointerMove={(e) => pick(e.clientX, e.currentTarget.getBoundingClientRect())}
        onPointerLeave={() => setHover(null)}
        onKeyDown={(e) => {
          if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return
          e.preventDefault()
          e.stopPropagation()
          setHover((h) => Math.min(count - 1, Math.max(0, (h ?? 0) + (e.key === 'ArrowRight' ? 1 : -1))))
        }}
        onBlur={() => setHover(null)}
      >
        {ticks.map((t) => (
          <g key={t}>
            <line className="grid" x1={PAD.left} x2={PAD.left + innerW} y1={y(t)} y2={y(t)} />
            <text className="tick" x={PAD.left - 8} y={y(t) + 4} textAnchor="end">{format(t)}</text>
          </g>
        ))}
        {[firstMonth, 12, 24, 36].filter((m) => m - firstMonth < count).map((m) => (
          <text key={m} className="tick" x={x(m - firstMonth)} y={height - 6} textAnchor="middle">{m === firstMonth ? `Mes ${m}` : m}</text>
        ))}
        {target && (
          <g>
            <line className="reference" x1={PAD.left} x2={PAD.left + innerW} y1={y(target.value)} y2={y(target.value)} />
            <text className="tick" x={PAD.left + 6} y={y(target.value) + 15}>{target.label}</text>
          </g>
        )}
        {series.map((s) => <path key={s.id} d={path(s.values)} fill="none" stroke={s.color} strokeWidth={2} strokeLinejoin="round" strokeLinecap="round" opacity={s.muted ? 0.75 : 1} />)}
        {ends.map(({ s, y: endY, labelY }) => (
          <g key={s.id}>
            <circle className="ring" cx={x(count - 1)} cy={endY} r={4.5} fill={s.color} />
            <text className="end-label" x={x(count - 1) + 10} y={labelY + 4}>{format(s.values[count - 1])}</text>
          </g>
        ))}
        {hover !== null && (
          <g>
            <line className="crosshair" x1={x(hover)} x2={x(hover)} y1={PAD.top} y2={PAD.top + innerH} />
            {series.map((s) => <circle key={s.id} className="ring" cx={x(hover)} cy={y(s.values[hover])} r={4.5} fill={s.color} />)}
          </g>
        )}
      </svg>
      {hover !== null && (
        <div className="tip" style={{ left: Math.min(width - 190, Math.max(0, x(hover) + 12)), top: 8 }}>
          <strong>Mes {hover + firstMonth}</strong>
          {series.map((s) => (
            <span key={s.id}><i style={{ background: s.color }} />{s.label}<b>{format(s.values[hover])}</b></span>
          ))}
        </div>
      )}
    </div>
  )
}
