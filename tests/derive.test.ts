import { describe, expect, test } from 'vitest'
import { derive } from '../src/model/derive'
import { createDefaultState } from '../src/state/defaults'
import { mergeSafe } from '../src/state/persist'
import { isAllocationValid, normalizeAllocation } from '../src/model/allocation'
import { isMilestoneValidated, missingEvidence, safeEvidenceUrl } from '../src/model/milestones'
import { cohortMatrix, pmfStageIsSupported } from '../src/model/pmf'
import type { AppState, EvidenceItem } from '../src/state/types'

const withState = (change: (s: AppState) => AppState) => derive(change(createDefaultState()))
const baseline = withState((s) => s)

describe('uso de capital', () => {
  test('la distribución sugerida suma 100% y normalizar corrige una inválida', () => {
    expect(baseline.allocationValid).toBe(true)
    expect(baseline.budget).toBe(1_250_000)
    expect(isAllocationValid([50, 60])).toBe(false)
    expect(isAllocationValid(normalizeAllocation([33, 33, 60, 7]))).toBe(true)
    expect(isAllocationValid(normalizeAllocation([0, 0, 0]))).toBe(true)
  })
})

describe('canales', () => {
  test('más presupuesto por canal cambia su CAC y el mezclado', () => {
    const more = withState((s) => ({ ...s, channels: s.channels.map((c) => (c.id === 'directa' ? { ...c, budget: 2800 } : c)) }))
    expect(more.channelResults[0].cac!).toBeGreaterThan(baseline.channelResults[0].cac!)
    expect(more.blended!).toBeGreaterThan(baseline.blended!)
  })
  test('conversión y ciclo cambian el Product-Channel Fit', () => {
    const passes = (d: typeof baseline, id: string) => d.channelResults.find((r) => r.input.id === id)!.checks.filter((c) => c.pass).length
    const faster = withState((s) => ({ ...s, channels: s.channels.map((c) => (c.id === 'erp' ? { ...c, cycleDays: 60, closePct: 90, budget: 100, commissionPct: 0 } : c)) }))
    expect(passes(faster, 'erp')).toBeGreaterThan(passes(baseline, 'erp'))
  })
  test('sin canales activos no hay CAC mezclado ni ranking', () => {
    const none = withState((s) => ({ ...s, channels: s.channels.map((c) => ({ ...c, active: false })) }))
    expect(none.blended).toBeNull()
    expect(none.ranking.lowestCac).toBeNull()
  })
  test('un canal sin leads no divide entre cero', () => {
    const d = withState((s) => ({ ...s, channels: s.channels.map((c) => ({ ...c, leads: 0 })) }))
    expect(d.channelResults[0].cac).toBeNull()
  })
})

describe('PMF', () => {
  test('cambiar churn mueve la retención, pero nada cuenta como evidencia por defecto', () => {
    const worse = withState((s) => ({ ...s, scenarios: { ...s.scenarios, base: { ...s.scenarios.base, churnPct: 8 } } }))
    expect(worse.goals[0].value).toBeLessThan(baseline.goals[0].value)
    expect(baseline.pmf.evidenced).toBe(0)
  })
  test('no admite "respaldado" sin evidencia documental de todas las metas', () => {
    expect(pmfStageIsSupported('respaldado', baseline.goals)).toBe(false)
    expect(pmfStageIsSupported('evaluacion', baseline.goals)).toBe(true)
  })
  test('la matriz de cohortes es triangular', () => {
    const m = cohortMatrix(createDefaultState().pmf, 3, 4)
    expect(m[0].every((v) => v !== null)).toBe(true)
    expect(m[3].filter((v) => v !== null)).toHaveLength(1)
  })
})

describe('hitos', () => {
  const item: EvidenceItem = { id: 'x', name: 'x', status: 'validado', evidence: 'https://ejemplo.com/a.pdf', date: '2027-01-01', owner: 'Equipo', verifier: 'Auditor' }
  test('marcar validado sin evidencia no valida', () => {
    expect(isMilestoneValidated({ ...item, evidence: '' })).toBe(false)
    expect(missingEvidence({ ...item, evidence: '', verifier: '' })).toEqual(['documento', 'verificador'])
  })
  test('el responsable no puede verificarse a sí mismo', () => {
    expect(isMilestoneValidated({ ...item, verifier: 'equipo' })).toBe(false)
    expect(isMilestoneValidated(item)).toBe(true)
  })
  test('solo https se vuelve enlace', () => {
    expect(safeEvidenceUrl('javascript:alert(1)')).toBeNull()
    expect(safeEvidenceUrl('https://ejemplo.com')).toBe('https://ejemplo.com')
  })
})

describe('Serie A y dilución', () => {
  test('ARR de salida y múltiplo cambian la valuación', () => {
    expect(baseline.terms!.pre).toBeCloseTo(19.92e6)
    expect(withState((s) => ({ ...s, seriesA: { ...s.seriesA, multiple: 12 } })).terms!.pre).toBeCloseTo(29.88e6)
  })
  test('capital y porcentaje ofrecido cambian la dilución', () => {
    const d = (stakePct: number) => withState((s) => ({ ...s, seriesA: { ...s.seriesA, method: 'porcentaje', stakePct } })).stages.at(-1)!.cap.initial
    expect(d(30)).toBeLessThan(d(15))
  })
  test('el segundo tramo cambia el cap table y puede excluirse', () => {
    expect(baseline.stages.map((s) => s.id)).toEqual(['inicial', 'tramo2', 'serieA'])
    expect(baseline.stages[1].invested).toBe(10_000_000)
    expect(withState((s) => ({ ...s, tranche: { ...s.tranche, simulate: false } })).stages).toHaveLength(2)
    expect(withState((s) => ({ ...s, tranche: { ...s.tranche, buyer: 'otro' } })).stages[1].cap.others).toBeGreaterThan(0)
  })
  test('el pro rata mantiene el porcentaje y exige capital adicional', () => {
    const d = withState((s) => ({ ...s, seriesA: { ...s.seriesA, participation: 'prorrata' } }))
    expect(d.stages[2].cap.initial).toBeCloseTo(d.stages[1].cap.initial)
    expect(d.proRataCost).toBeGreaterThan(0)
    expect(d.stages[2].invested).toBeCloseTo(10_000_000 + d.proRataCost)
  })
  test('la secundaria genera efectivo hipotético', () => {
    expect(withState((s) => ({ ...s, seriesA: { ...s.seriesA, participation: 'secundaria' } })).secondaryCash).toBeGreaterThan(0)
  })
  test('un reparto inicial imposible deja el recorrido vacío', () => {
    expect(withState((s) => ({ ...s, capital: { ...s.capital, stakePct: 25, poolPct: 80 } })).stages).toEqual([])
  })
})

describe('persistencia', () => {
  test('descarta tipos inválidos y conserva los válidos', () => {
    const d = createDefaultState()
    const merged = mergeSafe(d, { capital: { investment: 'x', stakePct: 7, allocation: 'no' }, scenarioId: 5, team: [{ value: 60 }, null] })
    expect(merged.capital.investment).toBe(5_000_000)
    expect(merged.capital.stakePct).toBe(7)
    expect(merged.capital.allocation).toHaveLength(6)
    expect(merged.scenarioId).toBe('base')
    expect(merged.team[0].value).toBe(60)
    expect(mergeSafe({ a: null, b: true }, { a: -3, b: 'x' })).toEqual({ a: null, b: true })
    expect(mergeSafe({ a: 1 }, null)).toEqual({ a: 1 })
  })
})
