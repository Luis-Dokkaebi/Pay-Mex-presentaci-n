import { cac, ltvToCac, paybackMonths, retentionAt, simpleLtv, type Maybe } from './finance'
import type { ChannelInput, ChannelThresholds } from '../state/types'

export interface ChannelResult {
  input: ChannelInput
  qualified: number
  demos: number
  proposals: number
  customers: number
  spend: number
  cac: Maybe
  ltv: Maybe
  ltvCac: Maybe
  payback: Maybe
  retention6m: number
  capacityUse: Maybe
  checks: { id: string; label: string; pass: boolean }[]
}

const pct = (n: number) => n / 100

export function evaluateChannel(c: ChannelInput, t: ChannelThresholds, cacTarget: number): ChannelResult {
  const qualified = c.leads * pct(c.qualifiedPct)
  const demos = qualified * pct(c.demoPct)
  const proposals = demos * pct(c.proposalPct)
  const customers = Math.min(proposals * pct(c.closePct), c.capacity)
  const commissionPerCustomer = c.arpa * 12 * pct(c.commissionPct)
  const spend = c.budget + customers * (c.onboarding + commissionPerCustomer)
  const channelCac = cac(spend, customers)
  const ltv = simpleLtv(c.arpa, pct(c.marginPct), pct(c.churnPct))
  const ratio = ltvToCac(ltv, channelCac)
  const payback = paybackMonths(channelCac, c.arpa, pct(c.marginPct))
  const retention6m = retentionAt(7, 1, pct(c.churnPct))

  return {
    input: c,
    qualified,
    demos,
    proposals,
    customers,
    spend,
    cac: channelCac,
    ltv,
    ltvCac: ratio,
    payback,
    retention6m,
    capacityUse: c.capacity > 0 ? customers / c.capacity : null,
    checks: [
      { id: 'cac', label: 'CAC dentro del objetivo', pass: channelCac !== null && channelCac <= cacTarget },
      { id: 'ltv', label: `LTV/CAC de ${t.minLtvCac}x o más`, pass: ratio !== null && ratio >= t.minLtvCac },
      { id: 'pay', label: `Payback de ${t.maxPayback} meses o menos`, pass: payback !== null && payback <= t.maxPayback },
      { id: 'cycle', label: `Cierre en ${t.maxCycleDays} días o menos`, pass: c.cycleDays <= t.maxCycleDays },
      { id: 'ret', label: `Retención a 6 meses de ${t.minRetentionPct}% o más`, pass: retention6m * 100 >= t.minRetentionPct },
    ],
  }
}

/** CAC mezclado = gasto total de los canales activos / clientes nuevos totales. */
export function blendedCac(results: ChannelResult[]): Maybe {
  const spend = results.reduce((sum, r) => sum + r.spend, 0)
  const customers = results.reduce((sum, r) => sum + r.customers, 0)
  return cac(spend, customers)
}

function best(results: ChannelResult[], score: (r: ChannelResult) => Maybe): ChannelResult | null {
  return results.reduce<ChannelResult | null>((winner, r) => {
    const value = score(r)
    if (value === null) return winner
    const current = winner ? score(winner) : null
    return current === null || value > current ? r : winner
  }, null)
}

export function rankChannels(results: ChannelResult[]) {
  const total = results.reduce((sum, r) => sum + r.customers, 0)
  const concentrated = best(results, (r) => (total > 0 ? r.customers / total : null))
  return {
    lowestCac: best(results, (r) => (r.cac === null ? null : -r.cac)),
    bestRetention: best(results, (r) => r.retention6m),
    bestLtvCac: best(results, (r) => r.ltvCac),
    /** Más escalable: mayor capacidad mensual todavía sin usar. */
    mostScalable: best(results, (r) => r.input.capacity - r.customers),
    concentration: concentrated,
    concentrationShare: concentrated && total > 0 ? concentrated.customers / total : null,
  }
}

export interface ChannelComparison {
  id: 'cac' | 'conversion' | 'cycle' | 'arpa' | 'retention' | 'margin' | 'payback'
  a: Maybe
  b: Maybe
  better: 'a' | 'b' | null
}

/** Compara dos canales métrica por métrica. No recomienda escalar ni apagar: solo dice cuál sale mejor en cada una. */
export function compareChannels(a: ChannelResult, b: ChannelResult): ChannelComparison[] {
  const row = (id: ChannelComparison['id'], read: (r: ChannelResult) => Maybe, lowerWins = false): ChannelComparison => {
    const [x, y] = [read(a), read(b)]
    if (x === null || y === null || x === y) return { id, a: x, b: y, better: null }
    return { id, a: x, b: y, better: x < y === lowerWins ? 'a' : 'b' }
  }
  return [
    row('cac', (r) => r.cac, true),
    row('conversion', (r) => (r.input.leads > 0 ? r.customers / r.input.leads : null)),
    row('cycle', (r) => r.input.cycleDays, true),
    row('arpa', (r) => r.input.arpa * 12),
    row('retention', (r) => r.retention6m),
    row('margin', (r) => pct(r.input.marginPct)),
    row('payback', (r) => r.payback, true),
  ]
}
