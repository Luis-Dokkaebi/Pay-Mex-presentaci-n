import { describe, expect, test } from 'vitest'
import { projectScenario } from '../src/model/projection'
import { createDefaultState } from '../src/state/defaults'

const base = createDefaultState().scenarios.base

describe('proyección a 36 meses', () => {
  test('el escenario base reproduce los hitos del documento', () => {
    const rows = projectScenario(base)
    const at = (m: number) => rows[m - 1]
    expect(rows).toHaveLength(36)
    expect([12, 24, 36].map((m) => Math.round(at(m).customers))).toEqual([100, 300, 750])
    expect([12, 24, 36].map((m) => at(m).mrrSubscriptions)).toEqual([18_000, 66_000, 187_500])
    expect(at(36).mrrEnterprise * 12).toBe(240_000)
    expect(at(36).arr).toBe(2_490_000)
  })
  test('cambiar ARPA mueve MRR y ARR', () => {
    const more = projectScenario({ ...base, arpa: 200 })
    expect(more[11].mrrSubscriptions).toBe(20_000)
    expect(more[35].arr).toBeGreaterThan(2_490_000)
  })
  test('más churn deja menos clientes', () => {
    expect(projectScenario({ ...base, churnPct: 6 })[35].customers).toBeLessThan(750)
  })
  test('la adquisición se detiene cuando se agota el presupuesto', () => {
    const rows = projectScenario({ ...base, cac: 2500 }, 1_000_000)
    expect(rows[35].cumulativeAcquisitionSpend).toBeLessThanOrEqual(1_000_000 + 1e-6)
    expect(rows.some((r) => r.budgetLimited)).toBe(true)
    expect(projectScenario(base, 1_000_000).some((r) => r.budgetLimited)).toBe(false)
  })
  test('el GMV no entra al MRR; solo cuenta el take rate como ingreso comercial', () => {
    const row = projectScenario({ ...base, gmvMonthly: 100_000, takeRatePct: 4 })[0]
    expect(row.tradeIncome).toBe(4000)
    expect(row.mrr).toBe(row.mrrSubscriptions + row.mrrEnterprise)
  })
  test('CAC en cero no produce infinitos', () => {
    expect(projectScenario({ ...base, cac: 0 }, 1000).every((r) => Number.isFinite(r.customers))).toBe(true)
  })
})
