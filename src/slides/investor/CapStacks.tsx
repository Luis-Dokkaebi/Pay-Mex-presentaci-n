import { SERIES } from '../../components/charts/scale'
import type { Cap } from '../../model/capTable'
import type { Derived } from '../../model/derive'
import { pct } from '../../model/format'

export const HOLDERS: { key: keyof Cap; label: string; color: string }[] = [
  { key: 'founders', label: 'Fundadores y equipo', color: SERIES.blue },
  { key: 'initial', label: 'Inversionista inicial', color: SERIES.orange },
  { key: 'pool', label: 'Pool de opciones', color: SERIES.aqua },
  { key: 'seriesA', label: 'Nuevos inversionistas Serie A', color: SERIES.yellow },
  { key: 'others', label: 'Otros accionistas', color: SERIES.magenta },
]
const MIN_LABEL_SHARE = 0.09

export const holderRows = (stages: Derived['stages']): string[][] =>
  HOLDERS.map((h) => [h.label, ...stages.map((s) => pct(s.cap[h.key], 2))])

export function CapStacks({ stages }: { stages: Derived['stages'] }) {
  return (
    <ul className="stacks">
      {stages.map((s) => (
        <li key={s.id}>
          <span>{s.label}{s.id === 'tramo2' && <small>condicionado</small>}</span>
          <div className="stack" role="img" aria-label={HOLDERS.map((h) => `${h.label} ${pct(s.cap[h.key])}`).join(', ')}>
            {HOLDERS.filter((h) => s.cap[h.key] > 0.0005).map((h) => (
              <span key={h.key} style={{ width: `${s.cap[h.key] * 100}%`, background: h.color }} title={`${h.label}: ${pct(s.cap[h.key], 2)}`}>
                {s.cap[h.key] >= MIN_LABEL_SHARE && pct(s.cap[h.key], 0)}
              </span>
            ))}
          </div>
        </li>
      ))}
    </ul>
  )
}
