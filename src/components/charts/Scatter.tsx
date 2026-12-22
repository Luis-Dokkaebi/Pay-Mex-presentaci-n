import { useState } from 'react'
import { useWidth } from '../hooks'
import { placeLabels } from './labels'
import { niceTicks } from './scale'

export interface Bubble { id: string; label: string; x: number; y: number; size: number; color: string; detail: string[] }

const PAD = { top: 16, right: 28, bottom: 44, left: 48 }
const HEIGHT = 330

export function Scatter({ bubbles, xLabel, yLabel, formatX, formatY, target, label }: {
  bubbles: Bubble[]; xLabel: string; yLabel: string; formatX: (v: number) => string; formatY: (v: number) => string
  target?: { value: number; label: string }; label: string
}) {
  const [ref, width] = useWidth<HTMLDivElement>()
  const [active, setActive] = useState<string | null>(null)
  if (bubbles.length === 0) return <div ref={ref} className="plot"><p className="empty">Activa al menos un canal con clientes para dibujar el mapa.</p></div>

  const xt = niceTicks(Math.max(...bubbles.map((b) => b.x)) * 1.05)
  const yt = niceTicks(Math.max(target?.value ?? 0, ...bubbles.map((b) => b.y)) * 1.1)
  const innerW = Math.max(60, width - PAD.left - PAD.right)
  const innerH = HEIGHT - PAD.top - PAD.bottom
  const x = (v: number) => PAD.left + (v / xt[xt.length - 1]) * innerW
  const y = (v: number) => PAD.top + innerH - (v / yt[yt.length - 1]) * innerH
  const biggest = Math.max(...bubbles.map((b) => b.size))
  const r = (size: number) => 5 + 13 * Math.sqrt(size / biggest)
  const placed = placeLabels(bubbles.map((b) => ({ text: b.label, x: x(b.x), y: y(b.y), r: r(b.size) })), width)
  const current = bubbles.find((b) => b.id === active)

  return (
    <div ref={ref} className="plot">
      <svg width={width} height={HEIGHT} role="img" aria-label={label}>
        {yt.map((t) => (
          <g key={t}>
            <line className="grid" x1={PAD.left} x2={PAD.left + innerW} y1={y(t)} y2={y(t)} />
            <text className="tick" x={PAD.left - 8} y={y(t) + 4} textAnchor="end">{formatY(t)}</text>
          </g>
        ))}
        {xt.map((t) => <text key={t} className="tick" x={x(t)} y={HEIGHT - 26} textAnchor="middle">{formatX(t)}</text>)}
        <text className="axis-name" x={PAD.left + innerW} y={HEIGHT - 6} textAnchor="end">{xLabel}</text>
        <text className="axis-name" x={PAD.left + 6} y={PAD.top - 3}>{yLabel}</text>
        {target && (
          <g>
            <line className="reference" x1={PAD.left} x2={PAD.left + innerW} y1={y(target.value)} y2={y(target.value)} />
            <text className="tick" x={PAD.left + 6} y={y(target.value) - 6}>{target.label}</text>
          </g>
        )}
        {bubbles.map((b, i) => {
          const spot = placed[i]
          return (
            <g key={b.id} tabIndex={0} role="img" aria-label={`${b.label}: ${b.detail.join(', ')}`} opacity={active && active !== b.id ? 0.45 : 1}
              onPointerEnter={() => setActive(b.id)} onPointerLeave={() => setActive(null)} onFocus={() => setActive(b.id)} onBlur={() => setActive(null)}>
              <circle cx={x(b.x)} cy={y(b.y)} r={Math.max(16, r(b.size))} fill="transparent" />
              <circle className="ring" cx={x(b.x)} cy={y(b.y)} r={r(b.size)} fill={b.color} />
              {spot && <text className="end-label" x={spot.x} y={spot.y} textAnchor={spot.anchor}>{b.label}</text>}
            </g>
          )
        })}
      </svg>
      {current && (
        <div className="tip" style={{ left: Math.min(width - 210, Math.max(0, x(current.x) + 22)), top: Math.min(HEIGHT - 130, Math.max(0, y(current.y) + 18)) }}>
          <strong>{current.label}</strong>
          {current.detail.map((line) => <span key={line}>{line}</span>)}
        </div>
      )}
    </div>
  )
}
