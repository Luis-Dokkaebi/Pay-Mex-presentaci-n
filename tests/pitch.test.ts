import { afterEach, describe, expect, it, vi } from 'vitest'
import { compareChannels } from '../src/model/channels'
import { buildScenarioCsv } from '../src/model/csv'
import { derive } from '../src/model/derive'
import { facilitatedVolume, transactionIncome } from '../src/model/market'
import { pmfEvidenceLevel, retentionCurve } from '../src/model/pmf'
import { createDefaultState } from '../src/state/defaults'
import { loadState } from '../src/state/persist'

describe('escala México-China', () => {
  it('reproduce el escenario hipotético del 30%', () => {
    expect(facilitatedVolume(143.2e9, 30)).toBeCloseTo(42.96e9)
    expect(transactionIncome(143.2e9, 30, 0.5)).toBeCloseTo(214.8e6)
    expect(transactionIncome(143.2e9, 30, 3)).toBeCloseTo(1288.8e6)
    expect(transactionIncome(143.2e9, 30, 5)).toBeCloseTo(2148e6)
  })
  it('limita porcentajes imposibles y volúmenes negativos', () => {
    expect(facilitatedVolume(100, 150)).toBe(100)
    expect(transactionIncome(-5, 10, 1)).toBe(0)
  })
  it('no arranca en 30%', () => {
    expect(createDefaultState().market.capturePct).toBeLessThan(1)
  })
})

describe('estado de evidencia de PMF', () => {
  const score = (evidenced: number) => ({ met: 5, evidenced, total: 5 })
  it('cumplir metas simuladas no cuenta como evidencia', () => {
    expect(pmfEvidenceLevel(score(0), false)).toBe('insuficiente')
  })
  it('una sola métrica documentada solo abre la validación', () => {
    expect(pmfEvidenceLevel(score(1), true)).toBe('validacion')
    expect(pmfEvidenceLevel(score(3), true)).toBe('senales')
  })
  it('exige todas las metas y respuestas de clientes para darlo por validado', () => {
    expect(pmfEvidenceLevel(score(5), false)).toBe('senales')
    expect(pmfEvidenceLevel(score(5), true)).toBe('validado')
  })
  it('la curva de retención inicia en 100% y baja con el churn', () => {
    const curve = retentionCurve(createDefaultState().pmf, 3, 12)
    expect(curve[0]).toBe(1)
    expect(curve).toHaveLength(12)
    expect(curve[11]).toBeLessThan(curve[1])
  })
})

describe('comparación de canales', () => {
  const d = derive(createDefaultState())
  const by = (id: string) => d.channelResults.find((r) => r.input.id === id)!
  it('explica en qué gana cada canal', () => {
    const rows = compareChannels(by('referidos'), by('erp'))
    expect(rows.find((r) => r.id === 'cac')?.better).toBe('a')
    expect(rows.find((r) => r.id === 'retention')?.better).toBe('b')
  })
  it('declara empate cuando se compara un canal consigo mismo', () => {
    expect(compareChannels(by('erp'), by('erp')).every((r) => r.better === null)).toBe(true)
  })
})

describe('integración con el estado', () => {
  afterEach(() => vi.unstubAllGlobals())
  it('el CSV incluye la escala de mercado', () => {
    const s = createDefaultState()
    expect(buildScenarioCsv(s, derive(s), '2026-12-22')).toContain('Volumen facilitado USD (no es ingreso)')
  })
  it('conserva lo guardado en la versión anterior y adopta el nuevo uso de capital', () => {
    const old = JSON.stringify({ capital: { investment: 7_000_000, allocation: [{ id: 'producto', name: 'Viejo', pct: 90 }] } })
    vi.stubGlobal('window', { localStorage: { getItem: (k: string) => (k.endsWith('v1') ? old : null) } })
    const s = loadState()
    expect(s.capital.investment).toBe(7_000_000)
    expect(s.capital.allocation.map((a) => a.pct)).toEqual([30, 25, 15, 10, 10, 10])
  })
})
