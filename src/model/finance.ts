/**
 * Fórmulas financieras puras. Las tasas entran como fracción (0.65 = 65%).
 * Devuelven `null` cuando el resultado no existe (división por cero, rango inválido).
 */
export type Maybe = number | null

/** Por debajo de este churn mensual, el LTV simplificado deja de ser creíble. */
export const MIN_RELIABLE_CHURN = 0.005
export const MONTHS_PER_YEAR = 12

const isFraction = (n: number) => Number.isFinite(n) && n >= 0 && n <= 1
const isAmount = (n: number) => Number.isFinite(n) && n >= 0

export function safeDiv(numerator: Maybe, denominator: Maybe): Maybe {
  if (numerator === null || denominator === null) return null
  if (!Number.isFinite(numerator) || !Number.isFinite(denominator) || denominator === 0) return null
  return numerator / denominator
}

/** Post-money = inversión / porcentaje adquirido. */
export function postMoney(investment: number, stake: number): Maybe {
  if (!isAmount(investment) || !isFraction(stake) || stake === 0) return null
  return investment / stake
}

/** Pre-money = post-money − inversión. */
export function preMoney(investment: number, stake: number): Maybe {
  const post = postMoney(investment, stake)
  return post === null ? null : post - investment
}

/** CAC = gasto atribuible de ventas y marketing / nuevos clientes pagadores. */
export function cac(spend: number, newCustomers: number): Maybe {
  if (!isAmount(spend) || !(newCustomers > 0)) return null
  return safeDiv(spend, newCustomers)
}

/** Payback (meses) = CAC / (ARPA × margen bruto). */
export function paybackMonths(cacValue: Maybe, arpa: number, margin: number): Maybe {
  if (cacValue === null || cacValue < 0 || !isAmount(arpa) || !isFraction(margin)) return null
  return safeDiv(cacValue, arpa * margin)
}

/** LTV simplificado = ARPA × margen bruto / churn mensual. */
export function simpleLtv(arpa: number, margin: number, churn: number): Maybe {
  if (!isAmount(arpa) || !isFraction(margin) || !isFraction(churn) || churn === 0) return null
  return (arpa * margin) / churn
}

export const isLtvUnreliable = (churn: number) => !(churn >= MIN_RELIABLE_CHURN)

export function ltvToCac(ltv: Maybe, cacValue: Maybe): Maybe {
  if (cacValue === null || cacValue <= 0) return null
  return safeDiv(ltv, cacValue)
}

export const mrr = (customers: number, arpa: number) => Math.max(0, customers) * Math.max(0, arpa)
export const arr = (mrrValue: number) => mrrValue * MONTHS_PER_YEAR

/** Clientes que el presupuesto alcanza a adquirir al CAC dado. */
export function affordableCustomers(budget: number, cacValue: number): Maybe {
  if (!isAmount(budget) || !(cacValue > 0)) return null
  return Math.floor(budget / cacValue)
}

/** Retención en el mes m: activación del primer mes y churn constante después. */
export function retentionAt(month: number, firstMonthRetention: number, churn: number): number {
  if (month <= 0) return 1
  const kept = Math.pow(1 - Math.min(1, Math.max(0, churn)), month - 1)
  return Math.min(1, Math.max(0, firstMonthRetention)) * kept
}

/** Meses de caja = (inversión − costos de transacción) / consumo mensual neto. */
export function runwayMonths(cash: number, monthlyBurn: number): Maybe {
  if (!isAmount(cash) || !(monthlyBurn > 0)) return null
  return cash / monthlyBurn
}

/** Valuación ilustrativa = ARR × múltiplo. */
export const valuationFromArr = (arrValue: number, multiple: number) =>
  Math.max(0, arrValue) * Math.max(0, multiple)

/** ARR que haría falta para sostener una valuación al múltiplo elegido. */
export const arrNeededFor = (valuation: number, multiple: number): Maybe =>
  multiple > 0 ? safeDiv(valuation, multiple) : null
