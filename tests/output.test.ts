import { describe, expect, test } from 'vitest'
import { buildScenarioCsv, csvCell } from '../src/model/csv'
import { derive } from '../src/model/derive'
import { months, num, pct, times, usd, usdShort } from '../src/model/format'
import { buildInsights, executiveReading } from '../src/model/insights'
import { createDefaultState } from '../src/state/defaults'

const state = createDefaultState()

describe('formato', () => {
  test('abrevia montos y marca los valores ausentes', () => {
    expect(usdShort(2_490_000)).toBe('US$2.49M')
    expect(usdShort(100_000_000)).toBe('US$100M')
    expect(usdShort(18_000)).toBe('US$18K')
    expect(usdShort(450)).toBe('US$450')
    expect(usd(-5)).toBe('−US$5')
    expect(pct(0.05)).toBe('5%')
    expect(times(8.67)).toBe('8.7x')
    expect(months(3.846, 2)).toBe('3.85 meses')
    for (const f of [usd, usdShort, pct, times, months, num]) expect(f(null)).toBe('Sin dato')
  })
})

describe('CSV', () => {
  test('neutraliza fórmulas y escapa comillas', () => {
    expect(csvCell('=HYPERLINK("x")')).toBe(`"'=HYPERLINK(""x"")"`)
    expect(csvCell('@cmd')).toBe("'@cmd")
    expect(csvCell(Number.POSITIVE_INFINITY)).toBe('')
    expect(csvCell(null)).toBe('')
  })
  test('exporta 36 meses y conserva la etiqueta de simulación', () => {
    const csv = buildScenarioCsv(state, derive(state), '2026-12-22')
    expect(csv).toContain('SIMULACIÓN')
    expect(csv).toMatch(/\r\n36,750/)
    expect(csv).toContain('Usuarios activos de Pay Mex,52,reportado')
  })
})

describe('alertas', () => {
  test('avisa de la ronda a la baja, del CAC mezclado y del PMF sin evidencia', () => {
    const ids = buildInsights(state, derive(state)).map((i) => i.id)
    expect(ids).toEqual(expect.arrayContaining(['down', 'blend', 'pmf', 'tranche']))
    expect(ids).not.toContain('alloc')
  })
  test('avisa cuando el CAC alto agota el presupuesto', () => {
    const s = { ...state, scenarios: { ...state.scenarios, base: { ...state.scenarios.base, cac: 2500 } } }
    const ids = buildInsights(s, derive(s)).map((i) => i.id)
    expect(ids).toEqual(expect.arrayContaining(['budget', 'payback', 'ltv']))
  })
  test('la lectura ejecutiva aclara que no hay liquidez y soporta supuestos inválidos', () => {
    expect(executiveReading(state, derive(state))).toContain('sin liquidez')
    const broken = { ...state, capital: { ...state.capital, stakePct: 0 } }
    expect(executiveReading(broken, derive(broken))).toContain('Faltan supuestos')
  })
})
