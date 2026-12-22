import { arr, mrr } from './finance'
import type { ScenarioAssumptions } from '../state/types'

export const PROJECTION_MONTHS = 36

export interface ProjectionRow {
  month: number
  customers: number
  newCustomers: number
  lostCustomers: number
  arpa: number
  cac: number
  mrrSubscriptions: number
  contracts: number
  mrrEnterprise: number
  mrr: number
  arr: number
  services: number
  tradeIncome: number
  grossProfit: number
  acquisitionSpend: number
  cumulativeAcquisitionSpend: number
  budgetLimited: boolean
}

const yearIndex = (month: number) => Math.floor((month - 1) / 12)

export function arpaForMonth(s: ScenarioAssumptions, month: number): number {
  const steps = [0, s.arpaStepY2, s.arpaStepY2 + s.arpaStepY3]
  return Math.max(0, s.arpa + steps[yearIndex(month)])
}

export function contractsForMonth(s: ScenarioAssumptions, month: number): number {
  if (month < s.contractStartMonth) return 0
  const span = PROJECTION_MONTHS - s.contractStartMonth + 1
  return Math.round((s.contractsM36 * (month - s.contractStartMonth + 1)) / span)
}

/**
 * Clientes finales = iniciales + nuevos − perdidos, mes a mes.
 * Con `acquisitionBudget` finito, la adquisición se detiene cuando se agota el presupuesto.
 */
export function projectScenario(
  s: ScenarioAssumptions,
  acquisitionBudget: number = Number.POSITIVE_INFINITY,
): ProjectionRow[] {
  const churn = s.churnPct / 100
  const margin = s.marginPct / 100
  const wanted = [s.newPerMonthY1, s.newPerMonthY2, s.newPerMonthY3]
  const rows: ProjectionRow[] = []

  for (let month = 1; month <= PROJECTION_MONTHS; month += 1) {
    const previous = rows.at(-1)
    const opening = previous?.customers ?? s.initialCustomers
    const spent = previous?.cumulativeAcquisitionSpend ?? 0
    const year = yearIndex(month)
    const cac = s.cac * Math.pow(1 + s.cacGrowthPct / 100, year)
    const affordable = cac > 0 ? Math.max(0, acquisitionBudget - spent) / cac : wanted[year]
    const newCustomers = Math.min(wanted[year], affordable)
    const lostCustomers = opening * churn
    const customers = Math.max(0, opening + newCustomers - lostCustomers)
    const arpa = arpaForMonth(s, month)
    const contracts = contractsForMonth(s, month)
    const mrrSubscriptions = mrr(Math.round(customers), arpa)
    const mrrEnterprise = mrr(contracts, s.contractPrice)
    const total = mrrSubscriptions + mrrEnterprise
    const tradeIncome = s.gmvMonthly * (s.takeRatePct / 100)
    const acquisitionSpend = newCustomers * cac

    rows.push({
      month,
      customers,
      newCustomers,
      lostCustomers,
      arpa,
      cac,
      mrrSubscriptions,
      contracts,
      mrrEnterprise,
      mrr: total,
      arr: arr(total),
      services: s.servicesMonthly,
      tradeIncome,
      grossProfit: total * margin + s.servicesMonthly * (s.servicesMarginPct / 100) + tradeIncome,
      acquisitionSpend,
      cumulativeAcquisitionSpend: spent + acquisitionSpend,
      budgetLimited: newCustomers < wanted[year] - 1e-9,
    })
  }
  return rows
}
