import type { AppState } from '../state/types'
import type { Derived } from './derive'
import { months, num, pct, times, usd, usdShort } from './format'

export interface Insight {
  id: string
  level: 'riesgo' | 'pendiente' | 'ok'
  text: string
}

const WEAK_RUNWAY_MONTHS = 18
const HIGH_CONCENTRATION = 0.4

/** Alertas deterministas: cada una nace de comparar dos valores visibles del modelo. */
export function buildInsights(s: AppState, d: Derived): Insight[] {
  const { unit } = d
  const list: (Insight | false)[] = [
    !d.allocationValid && { id: 'alloc', level: 'riesgo', text: `El uso de capital suma ${num(d.allocationTotal, 1)}%. Ajústalo a 100%.` },
    d.stages.length === 0 && { id: 'cap', level: 'riesgo', text: 'Inversionista, pool y otros superan 100%. El cap table no se puede calcular.' },
    d.budgetLimited && { id: 'budget', level: 'riesgo', text: `Con CAC de ${usd(unit.cac)} el presupuesto de adquisición (${usdShort(d.budget)}) se agota antes del mes 36 y frena el ARR.` },
    unit.payback !== null && unit.payback > s.thresholds.maxPayback && { id: 'payback', level: 'riesgo', text: `Payback de ${months(unit.payback, 2)}: supera la referencia interna de ${s.thresholds.maxPayback} meses.` },
    unit.ltvCac !== null && unit.ltvCac < s.thresholds.minLtvCac && { id: 'ltv', level: 'riesgo', text: `LTV/CAC de ${times(unit.ltvCac)}: por debajo de la referencia interna de ${s.thresholds.minLtvCac}x.` },
    unit.ltvUnreliable && { id: 'churn', level: 'riesgo', text: 'Churn casi en cero: el LTV simplificado deja de ser creíble.' },
    d.blended !== null && d.blended > unit.cac * 1.05 && { id: 'blend', level: 'riesgo', text: `El CAC mezclado de los canales (${usd(d.blended)}) supera el CAC objetivo (${usd(unit.cac)}).` },
    d.runway !== null && d.runway < WEAK_RUNWAY_MONTHS && { id: 'runway', level: 'riesgo', text: `La caja alcanza ${months(d.runway)}: menos que el plan de 18 a 24.` },
    d.terms !== null && d.post !== null && d.terms.pre < d.post && { id: 'down', level: 'riesgo', text: `Serie A a ${usdShort(d.terms.pre)} pre-money queda ${pct(1 - d.terms.pre / d.post, 0)} por debajo de la valuación implícita inicial (${usdShort(d.post)}).` },
    d.ranking.concentrationShare !== null && d.ranking.concentrationShare > HIGH_CONCENTRATION && { id: 'conc', level: 'riesgo', text: `${d.ranking.concentration?.input.name} aporta ${pct(d.ranking.concentrationShare, 0)} de los clientes nuevos.` },
    d.pmf.evidenced < d.pmf.total && { id: 'pmf', level: 'pendiente', text: `PMF: ${d.pmf.evidenced} de ${d.pmf.total} metas con evidencia documental.` },
    { id: 'tranche', level: d.conditionsMet === s.tranche.conditions.length ? 'ok' : 'pendiente', text: `Segundo tramo: ${d.conditionsMet} de ${s.tranche.conditions.length} condiciones comprobadas.` },
  ]
  return list.filter((i): i is Insight => i !== false)
}

export function executiveReading(s: AppState, d: Derived): string {
  const seriesA = d.stages.find((x) => x.id === 'serieA')
  const opening = `Con CAC de ${usd(d.unit.cac)} y ARPA de ${usd(d.active.arpa)}, cada cliente recupera su costo en ${months(d.unit.payback, 2)}.`
  const growth = `El modelo llega a ${usdShort(d.last.arr)} de ARR en el mes 36.`
  if (!seriesA || !d.terms) return `${opening} ${growth} Faltan supuestos válidos para calcular la Serie A.`
  const multiple = s.seriesA.method === 'multiplo' ? s.seriesA.multiple : d.terms.impliedMultiple
  return `${opening} ${growth} A ${times(multiple)} ARR, el inversionista inicial tendría ${pct(seriesA.cap.initial)} con un MOIC teórico de ${times(seriesA.moic, 2)}, sin liquidez.`
}
