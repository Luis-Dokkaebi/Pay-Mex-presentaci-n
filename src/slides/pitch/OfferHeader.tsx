import { EvidenceStatusBadge } from '../../components/EvidenceStatusBadge'
import { isMilestoneValidated } from '../../model/milestones'
import { pct, usdShort } from '../../model/format'
import { useStore } from '../../state/store'

/** La oferta en una línea: primer tramo, compuertas de evidencia y segundo tramo. Se mantiene visible en todas las pestañas. */
export function OfferHeader({ onConditions }: { onConditions: () => void }) {
  const { state, derived: d } = useStore()
  const { conditions, amount } = state.tranche
  return (
    <div className="offer">
      <div className="offer-tranche">
        <span>Primer tramo</span>
        <strong>{usdShort(state.capital.investment)}</strong>
        <p>por {pct(state.capital.stakePct / 100)} del capital</p>
        <EvidenceStatusBadge kind="hipotesis" label="Oferta propuesta" />
      </div>
      <div className="offer-gates">
        <p><b>{d.conditionsMet} de {conditions.length}</b> condiciones con evidencia</p>
        <ol aria-label="Condiciones del segundo tramo">
          {conditions.map((c) => {
            const met = isMilestoneValidated(c)
            return <li key={c.id} className={met ? 'met' : ''} title={`${c.name}: ${met ? 'comprobada' : 'sin comprobar'}`}><span className="sr-only">{c.name}: {met ? 'comprobada' : 'sin comprobar'}</span></li>
          })}
        </ol>
        <button type="button" className="link" onClick={onConditions}>Revisar condiciones</button>
      </div>
      <div className="offer-tranche offer-second">
        <span>Segundo tramo</span>
        <strong>{usdShort(amount)}</strong>
        <p>precio y porcentaje por negociar</p>
        <EvidenceStatusBadge kind="pendiente" label="Sujeto a evidencia" />
      </div>
    </div>
  )
}
