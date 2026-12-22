import { postMoney, safeDiv, valuationFromArr, type Maybe } from './finance'

export interface Cap {
  founders: number
  initial: number
  pool: number
  seriesA: number
  others: number
}

export const capTotal = (c: Cap) => c.founders + c.initial + c.pool + c.seriesA + c.others

/** Cap table al cierre de la ronda inicial. `null` si las partes superan 100%. */
export function initialCap(stake: number, pool: number, others: number): Cap | null {
  const founders = 1 - stake - pool - others
  if (founders < 0 || stake < 0 || pool < 0 || others < 0) return null
  return { founders, initial: stake, pool, seriesA: 0, others }
}

export interface RoundInput {
  /** Fracción vendida en la ronda primaria: capital nuevo / post-money. */
  sold: number
  /** Ampliación del pool, como fracción del capital posterior a la ronda. */
  poolIncrease: number
  /** Parte de la ronda que compra el inversionista inicial (0 a 1). */
  initialShare: number
  restTo: 'seriesA' | 'others'
}

/** Participación posterior = previa × (1 − dilución), más lo comprado en la ronda. */
export function applyRound(cap: Cap, round: RoundInput): Cap {
  const dilution = Math.min(1, Math.max(0, round.sold) + Math.max(0, round.poolIncrease))
  const keep = 1 - dilution
  const byInitial = round.sold * round.initialShare
  const rest = round.sold - byInitial
  return {
    founders: cap.founders * keep,
    initial: cap.initial * keep + byInitial,
    pool: cap.pool * keep + round.poolIncrease,
    seriesA: cap.seriesA * keep + (round.restTo === 'seriesA' ? rest : 0),
    others: cap.others * keep + (round.restTo === 'others' ? rest : 0),
  }
}

/** Parte de la ronda que debe comprar el inversionista para conservar su porcentaje. */
export function proRataShare(stake: number, sold: number, poolIncrease: number): number {
  if (sold <= 0) return 0
  return Math.min(1, (stake * (sold + poolIncrease)) / sold)
}

/** Venta secundaria: el inversionista transfiere parte de su posición; no entra caja a la empresa. */
export function applySecondary(cap: Cap, soldPortion: number): { cap: Cap; transferred: number } {
  const transferred = cap.initial * Math.min(1, Math.max(0, soldPortion))
  return {
    cap: { ...cap, initial: cap.initial - transferred, seriesA: cap.seriesA + transferred },
    transferred,
  }
}

export interface RoundTerms {
  pre: number
  post: number
  sold: number
  impliedMultiple: Maybe
}

/** Valuación por múltiplo de ARR: pre-money = ARR × múltiplo; vendido = capital / post-money. */
export function termsByMultiple(arrValue: number, multiple: number, raise: number): RoundTerms | null {
  const pre = valuationFromArr(arrValue, multiple)
  const post = pre + raise
  const sold = safeDiv(raise, post)
  if (sold === null || pre <= 0) return null
  return { pre, post, sold, impliedMultiple: safeDiv(pre, arrValue) }
}

/** Valuación por porcentaje ofrecido: post-money = capital / porcentaje. */
export function termsByStake(arrValue: number, raise: number, stake: number): RoundTerms | null {
  const post = postMoney(raise, stake)
  if (post === null || post <= raise) return null
  return { pre: post - raise, post, sold: stake, impliedMultiple: safeDiv(post - raise, arrValue) }
}

/** Ronda con pre-money fijo: usada para el segundo tramo. */
export function termsByPreMoney(pre: number, amount: number): RoundTerms | null {
  if (!(pre > 0) || amount < 0) return null
  return { pre, post: pre + amount, sold: amount / (pre + amount), impliedMultiple: null }
}

/** MOIC teórico = (valor en papel + efectivo hipotético recibido) / capital invertido. */
export const moic = (paperValue: number, invested: number, cashReceived = 0): Maybe =>
  invested > 0 ? (paperValue + cashReceived) / invested : null
