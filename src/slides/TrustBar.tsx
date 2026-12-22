import { TRUST } from '../content/labels'
import { useStore } from '../state/store'
import type { TrustLevel } from '../state/types'

const LEVELS = Object.keys(TRUST) as TrustLevel[]

/** Cuenta los datos del equipo y los supuestos del modelo según su respaldo real. */
export function TrustBar({ onEdit }: { onEdit: () => void }) {
  const { state } = useStore()
  const modelAssumptions = Object.keys(state.scenarios[state.scenarioId]).length
  const count = (level: TrustLevel) =>
    state.team.filter((t) => t.level === level).length + (level === 'simulacion' ? modelAssumptions : 0)
  const total = state.team.length + modelAssumptions
  const users = state.team.find((t) => t.id === 'activos')

  return (
    <section className="trust">
      <div className="trust-head">
        <h2>Confianza de los datos</h2>
        <p>
          {count('verificado')} de {total} datos tienen respaldo documental.
          {users?.value != null && ` El equipo reporta ${users.value} usuarios activos; faltan cohortes, pagos y retención para hablar de PMF.`}
        </p>
        <button type="button" className="btn" onClick={onEdit}>Editar datos del equipo</button>
      </div>
      <div className="trust-bar" role="img" aria-label={LEVELS.map((l) => `${TRUST[l]}: ${count(l)}`).join(', ')}>
        {LEVELS.filter((l) => count(l) > 0).map((l) => <span key={l} className={`trust-${l}`} style={{ flexGrow: count(l) }} />)}
      </div>
      <ul className="legend">
        {LEVELS.map((l) => <li key={l}><span className={`key trust-${l}`} aria-hidden="true" />{TRUST[l]} <b>{count(l)}</b></li>)}
      </ul>
    </section>
  )
}
