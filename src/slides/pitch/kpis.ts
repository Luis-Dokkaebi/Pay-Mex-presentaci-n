import { KPI_INFO } from '../../content/pitch'
import type { Derived } from '../../model/derive'
import { arr } from '../../model/finance'
import { months, num, times, usd, usdShort } from '../../model/format'
import type { AppState, EvidenceKind, KpiId } from '../../state/types'

/** KPI cuyo valor y nivel de confianza viene de los datos del equipo. */
const TEAM_ID: Partial<Record<KpiId, string>> = { arrReal: 'mrr', usuarios: 'activos', proyecto: 'proyecto' }
const teamDatum = (id: KpiId, s: AppState) => s.team.find((t) => t.id === TEAM_ID[id])

export const kpiKind = (id: KpiId, s: AppState): EvidenceKind => teamDatum(id, s)?.level ?? KPI_INFO[id].kind

export function kpiValue(id: KpiId, s: AppState, d: Derived): string {
  const team = teamDatum(id, s)?.value ?? null
  const values: Record<KpiId, () => string> = {
    inversion: () => usdShort(d.post),
    arrReal: () => (team === null ? 'No validado' : usdShort(arr(team))),
    usuarios: () => num(team),
    proyecto: () => usdShort(team),
    arr: () => usdShort(d.last.arr),
    cac: () => usd(d.unit.cac),
    payback: () => months(d.unit.payback, 2),
    ltvCac: () => times(d.unit.ltvCac),
    pmf: () => `${d.pmf.evidenced} de ${d.pmf.total}`,
    tramo: () => `${d.conditionsMet} de ${s.tranche.conditions.length}`,
    serieA: () => usdShort(d.terms?.pre ?? null),
    volumen: () => usdShort(s.market.volume),
    ingreso: () => usdShort(d.transactionIncome),
  }
  return values[id]()
}
