import { niceTicks } from './scale'

export interface Bar {
  id: string
  label: string
  value: number | null
  color: string
  detail?: string
}

/** Barras horizontales con el valor en la punta; los datos ausentes se declaran, no se dibujan. */
export function BarList({ bars, format, target, empty = 'Sin dato' }: {
  bars: Bar[]
  format: (v: number) => string
  target?: { value: number; label: string }
  empty?: string
}) {
  const ticks = niceTicks(Math.max(target?.value ?? 0, ...bars.map((b) => b.value ?? 0)))
  const max = ticks[ticks.length - 1]
  return (
    <div className="bars">
      {target && (
        <p className="bars-target"><span aria-hidden="true" className="dash" /> {target.label}: {format(target.value)}</p>
      )}
      <ul>
        {bars.map((b) => (
          <li key={b.id} title={b.detail}>
            <span className="bar-label">{b.label}</span>
            <span className="bar-track">
              {b.value === null ? <span className="bar-empty">{empty}</span> : (
                <>
                  <span className="bar-fill" style={{ width: `${(b.value / max) * 82}%`, background: b.color }} />
                  <span className="bar-value">{format(b.value)}</span>
                </>
              )}
              {target && <span className="bar-target" style={{ left: `${(target.value / max) * 82}%` }} />}
            </span>
          </li>
        ))}
      </ul>
    </div>
  )
}
