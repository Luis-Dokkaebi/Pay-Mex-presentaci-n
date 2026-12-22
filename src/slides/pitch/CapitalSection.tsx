import { CATEGORICAL } from '../../components/charts/scale'
import { NumField, Slider } from '../../components/controls'
import { EvidenceStatusBadge } from '../../components/EvidenceStatusBadge'
import { normalizeAllocation } from '../../model/allocation'
import { num, pct, usd, usdShort } from '../../model/format'
import { useStore } from '../../state/store'

const MIN_LABEL_PCT = 7
/** Un decimal solo cuando hace falta: 15, 12.5. */
const short = (v: number) => num(v, Math.round(v * 10) % 10 ? 1 : 0)

export function CapitalSection() {
  const { state, derived: d, patch } = useStore()
  const c = state.capital
  const setPct = (id: string, value: number) =>
    patch('capital', { allocation: c.allocation.map((a) => (a.id === id ? { ...a, pct: value } : a)) })
  const normalize = () => {
    const next = normalizeAllocation(c.allocation.map((a) => a.pct))
    patch('capital', { allocation: c.allocation.map((a, i) => ({ ...a, pct: next[i] })) })
  }
  const gap = 100 - d.allocationTotal

  return (
    <div className="pitch-split">
      <section>
        <h3>Cuánto vale Pay Mex según la oferta</h3>
        <p className="equation" aria-live="polite">
          <span><b>{usdShort(c.investment)}</b><small>inversión</small></span>
          <i>÷</i>
          <span><b>{pct(c.stakePct / 100)}</b><small>equity</small></span>
          <i>=</i>
          <span className="result"><b>{usdShort(d.post)}</b><small>post-money implícita</small></span>
        </p>
        <p className="equation-note">Antes de invertir: <b>{usdShort(d.pre)}</b> pre-money.</p>
        <Slider label="Capital del primer tramo" unit="M USD" value={c.investment / 1e6} min={1} max={10} step={0.1} onChange={(v) => patch('capital', { investment: Math.round(v * 1e6) })} />
        <Slider label="Equity del primer tramo" unit="%" value={c.stakePct} min={1} max={25} step={0.5} hint="Post-money = inversión / porcentaje. Pre-money = post-money − inversión." onChange={(v) => patch('capital', { stakePct: v })} />
        <p className="warning"><EvidenceStatusBadge kind="hipotesis" /> Es la valuación implícita de la oferta. Nadie la ha validado de forma independiente.</p>
      </section>

      <section>
        <h3>En qué se usa el capital</h3>
        <div className="use-bar" role="img" aria-label={c.allocation.map((a) => `${a.name} ${a.pct}%`).join(', ')}>
          {c.allocation.map((a, i) => a.pct > 0 && (
            <span key={a.id} style={{ flexGrow: a.pct, background: CATEGORICAL[i] }} title={`${a.name}: ${a.pct}%`}>{a.pct >= MIN_LABEL_PCT && `${short(a.pct)}%`}</span>
          ))}
        </div>
        <ul className="use-list">
          {c.allocation.map((a, i) => (
            <li key={a.id}>
              <span className="key" style={{ background: CATEGORICAL[i] }} aria-hidden="true" />
              <span>{a.name}</span>
              <b>{usd((c.investment * a.pct) / 100)}</b>
              <NumField label={`Parte para ${a.name}`} hideLabel unit="%" max={100} step={0.5} value={a.pct} onChange={(v) => setPct(a.id, v ?? 0)} />
            </li>
          ))}
        </ul>
        <p className={d.allocationValid ? 'sum' : 'sum sum-bad'} role="status">
          {d.allocationValid ? 'Suma 100%' : `Suma ${short(d.allocationTotal)}%: ${gap > 0 ? 'faltan' : 'sobran'} ${short(Math.abs(gap))} puntos`}
          {!d.allocationValid && <button type="button" className="btn" onClick={normalize}>Repartir a 100%</button>}
        </p>
        <p className="note">Distribución hipotética. No es un presupuesto aprobado.</p>
      </section>
    </div>
  )
}
