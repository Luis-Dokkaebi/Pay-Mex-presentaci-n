import { useState } from 'react'

export interface Slice { id: string; label: string; value: number; color: string }

const R = 80
const INNER = 54
const GAP = 0.022

const point = (angle: number, r: number) => `${(100 + r * Math.sin(angle)).toFixed(2)} ${(100 - r * Math.cos(angle)).toFixed(2)}`

function arc(start: number, end: number) {
  const large = end - start > Math.PI ? 1 : 0
  return `M${point(start, R)}A${R} ${R} 0 ${large} 1 ${point(end, R)}L${point(end, INNER)}A${INNER} ${INNER} 0 ${large} 0 ${point(start, INNER)}Z`
}

export function Donut({ slices, center, caption, format, label }: {
  slices: Slice[]; center: string; caption: string; format: (v: number) => string; label: string
}) {
  const [active, setActive] = useState<string | null>(null)
  const total = slices.reduce((sum, s) => sum + s.value, 0)
  const shown = slices.filter((s) => s.value > 0)
  const starts = shown.map((_, i) => shown.slice(0, i).reduce((sum, s) => sum + s.value, 0))
  const current = shown.find((s) => s.id === active)
  return (
    <svg viewBox="0 0 200 200" className="donut" role="img" aria-label={label}>
      {total > 0 && shown.map((s, i) => {
        const start = (starts[i] / total) * 2 * Math.PI
        const end = ((starts[i] + s.value) / total) * 2 * Math.PI
        const gap = shown.length > 1 && end - start > GAP * 2 ? GAP / 2 : 0
        return (
          <path
            key={s.id} d={arc(start + gap, Math.min(end - gap, start + 2 * Math.PI - 0.001))} fill={s.color}
            opacity={active && active !== s.id ? 0.4 : 1}
            onPointerEnter={() => setActive(s.id)} onPointerLeave={() => setActive(null)}
          />
        )
      })}
      <text x="100" y="99" textAnchor="middle" className="donut-value">{current ? format(current.value) : center}</text>
      <text x="100" y="116" textAnchor="middle" className="donut-caption">{current ? 'del capital' : caption}</text>
    </svg>
  )
}
