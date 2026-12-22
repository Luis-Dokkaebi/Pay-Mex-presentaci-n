import {
  applyRound, applySecondary, initialCap, moic, proRataShare, termsByMultiple, termsByPreMoney, termsByStake,
  type Cap, type RoundTerms,
} from './capTable'
import { allocationTotal, isAllocationValid } from './allocation'
import { blendedCac, evaluateChannel, rankChannels } from './channels'
import {
  affordableCustomers, isLtvUnreliable, ltvToCac, paybackMonths, postMoney, preMoney, runwayMonths, simpleLtv,
  type Maybe,
} from './finance'
import { isMilestoneValidated } from './milestones'
import { facilitatedVolume, transactionIncome } from './market'
import { pmfEvidenceLevel, pmfGoals, pmfScore } from './pmf'
import { projectScenario } from './projection'
import type { AppState, ScenarioId } from '../state/types'

export const SCENARIO_IDS: ScenarioId[] = ['conservador', 'base', 'acelerado']

export interface CapStage {
  id: 'inicial' | 'tramo2' | 'serieA'
  label: string
  cap: Cap
  post: number
  invested: number
  cashReceived: number
  paperValue: number
  moic: Maybe
}

export const acquisitionBudget = (s: AppState) => {
  const growth = s.capital.allocation.find((a) => a.id === 'crecimiento')
  return (s.capital.investment * (growth?.pct ?? 0)) / 100
}

export function unitEconomics(s: AppState, id: ScenarioId = s.scenarioId) {
  const a = s.scenarios[id]
  const margin = a.marginPct / 100
  const churn = a.churnPct / 100
  const ltv = simpleLtv(a.arpa, margin, churn)
  return {
    cac: a.cac,
    ltv,
    ltvCac: ltvToCac(ltv, a.cac),
    payback: paybackMonths(a.cac, a.arpa, margin),
    ltvUnreliable: isLtvUnreliable(churn),
    affordable: affordableCustomers(acquisitionBudget(s), a.cac),
  }
}

export function projectionFor(s: AppState, id: ScenarioId) {
  const cap = s.capital.limitByBudget ? acquisitionBudget(s) : Number.POSITIVE_INFINITY
  return projectScenario(s.scenarios[id], cap)
}

function capJourney(s: AppState, terms: RoundTerms | null, firstPost: Maybe) {
  const { capital, tranche, seriesA } = s
  const cap0 = initialCap(
    capital.stakePct / 100,
    capital.includePool ? capital.poolPct / 100 : 0,
    capital.othersPct / 100,
  )
  if (!cap0 || firstPost === null) return { stages: [] as CapStage[], proRataCost: 0, secondaryCash: 0 }

  const stage = (id: CapStage['id'], label: string, cap: Cap, post: number, invested: number, cash = 0): CapStage => ({
    id, label, cap, post, invested, cashReceived: cash, paperValue: cap.initial * post,
    moic: moic(cap.initial * post, invested, cash),
  })

  const stages = [stage('inicial', 'Ronda inicial', cap0, firstPost, capital.investment)]
  const second = tranche.simulate ? termsByPreMoney(tranche.preMoney, tranche.amount) : null
  if (second) {
    const buysInitial = tranche.buyer === 'inicial'
    const cap = applyRound(cap0, { sold: second.sold, poolIncrease: 0, initialShare: buysInitial ? 1 : 0, restTo: 'others' })
    stages.push(stage('tramo2', 'Segundo tramo', cap, second.post, capital.investment + (buysInitial ? tranche.amount : 0)))
  }

  if (!terms) return { stages, proRataCost: 0, secondaryCash: 0 }
  const before = stages[stages.length - 1]
  const poolIncrease = seriesA.poolIncreasePct / 100
  const share = seriesA.participation === 'prorrata' ? proRataShare(before.cap.initial, terms.sold, poolIncrease) : 0
  const afterRound = applyRound(before.cap, { sold: terms.sold, poolIncrease, initialShare: share, restTo: 'seriesA' })
  const sale = applySecondary(afterRound, seriesA.participation === 'secundaria' ? seriesA.secondaryPct / 100 : 0)
  const proRataCost = share * terms.sold * terms.post
  const secondaryCash = sale.transferred * terms.post
  stages.push(stage('serieA', 'Serie A', sale.cap, terms.post, before.invested + proRataCost, secondaryCash))
  return { stages, proRataCost, secondaryCash }
}

/** Único punto donde se combinan supuestos y fórmulas; todos los paneles leen de aquí. */
export function derive(s: AppState) {
  const { capital, seriesA, market } = s
  const active = s.scenarios[s.scenarioId]
  const stake = capital.stakePct / 100
  const post = postMoney(capital.investment, stake)
  const pre = preMoney(capital.investment, stake)
  const cash = Math.max(0, capital.investment - capital.transactionCosts)
  const percents = capital.allocation.map((a) => a.pct)

  const projections = Object.fromEntries(SCENARIO_IDS.map((id) => [id, projectionFor(s, id)])) as Record<
    ScenarioId, ReturnType<typeof projectScenario>
  >
  const projection = projections[s.scenarioId]
  const last = projection[projection.length - 1]

  const channelResults = s.channels.map((c) => evaluateChannel(c, s.thresholds, active.cac))
  const activeChannels = channelResults.filter((r) => r.input.active)

  const goals = pmfGoals(s.pmf, active.churnPct)
  const exitRow = projection[Math.min(projection.length, Math.max(1, seriesA.exitMonth)) - 1]
  const exitArr = seriesA.arrSource === 'modelo' ? exitRow.arr : seriesA.manualArr
  const terms = seriesA.method === 'multiplo'
    ? termsByMultiple(exitArr, seriesA.multiple, seriesA.raise)
    : termsByStake(exitArr, seriesA.raise, seriesA.stakePct / 100)

  return {
    active,
    unit: unitEconomics(s),
    pre,
    post,
    cash,
    runway: runwayMonths(cash, capital.monthlyBurn),
    allocationTotal: allocationTotal(percents),
    allocationValid: isAllocationValid(percents),
    budget: acquisitionBudget(s),
    projections,
    projection,
    last,
    plannedCustomers: projection.reduce((sum, r) => sum + r.newCustomers, 0),
    budgetLimited: projection.some((r) => r.budgetLimited),
    channelResults,
    activeChannels,
    blended: blendedCac(activeChannels),
    ranking: rankChannels(activeChannels),
    goals,
    pmf: pmfScore(goals),
    pmfEvidence: pmfEvidenceLevel(pmfScore(goals), Object.values(s.pmf.answers).every((a) => a === 'si')),
    facilitated: facilitatedVolume(market.volume, market.capturePct),
    transactionIncome: transactionIncome(market.volume, market.capturePct, market.takeRatePct),
    exitArr,
    terms,
    conditionsMet: s.tranche.conditions.filter(isMilestoneValidated).length,
    ...capJourney(s, terms, post),
  }
}

export type Derived = ReturnType<typeof derive>
