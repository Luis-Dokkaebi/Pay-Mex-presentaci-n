import { retentionAt } from './finance'
import type { PmfState } from '../state/types'

export interface PmfGoal {
  id: string
  label: string
  value: number
  target: number
  /** `min`: cumplir es llegar o superar. `max`: cumplir es quedar igual o por debajo. */
  direction: 'min' | 'max'
  met: boolean
  evidenced: boolean
}

export function pmfGoals(pmf: PmfState, churnPct: number): PmfGoal[] {
  const retention6m = retentionAt(6, pmf.firstMonthRetentionPct / 100, churnPct / 100) * 100
  const goals = [
    { id: 'retention', label: 'Retención a seis meses', value: retention6m, direction: 'min' as const },
    { id: 'repeat', label: 'Clientes que repiten operación', value: pmf.repeatPct, direction: 'min' as const },
    { id: 'pilot', label: 'Conversión de piloto a pagado', value: pmf.pilotPct, direction: 'min' as const },
    { id: 'churn', label: 'Churn mensual', value: churnPct, direction: 'max' as const },
    { id: 'recommend', label: 'Recomendación', value: pmf.recommendPct, direction: 'min' as const },
  ]
  return goals.map((g) => {
    const { target, evidence } = pmf.goals[g.id]
    const met = g.direction === 'min' ? g.value >= target : g.value <= target
    return { ...g, target, met, evidenced: met && evidence === 'verificado' }
  })
}

export const pmfScore = (goals: PmfGoal[]) => ({
  met: goals.filter((g) => g.met).length,
  evidenced: goals.filter((g) => g.evidenced).length,
  total: goals.length,
})

/** El estado "respaldado por evidencia" solo procede si todas las metas están documentadas. */
export function pmfStageIsSupported(stage: PmfState['stage'], goals: PmfGoal[]): boolean {
  return stage !== 'respaldado' || pmfScore(goals).evidenced === goals.length
}

/** Matriz triangular de cohortes: fila = mes de alta, columna = meses transcurridos. */
export function cohortMatrix(pmf: PmfState, churnPct: number, size = 8): (number | null)[][] {
  return Array.from({ length: size }, (_, cohort) =>
    Array.from({ length: size }, (_, age) => {
      if (age > size - 1 - cohort) return null
      if (age === 0) return 1
      const base = retentionAt(age, pmf.firstMonthRetentionPct / 100, churnPct / 100)
      return Math.min(1, base + (cohort * pmf.cohortGainPp) / 100)
    }),
  )
}

export type PmfEvidence = 'insuficiente' | 'validacion' | 'senales' | 'validado'
const SIGNALS_FROM = 3

/** Solo cuentan metas documentadas. Una métrica aislada nunca basta para declarar PMF. */
export function pmfEvidenceLevel(score: { evidenced: number; total: number }, clientsConfirm: boolean): PmfEvidence {
  if (score.evidenced === 0) return 'insuficiente'
  if (score.evidenced < SIGNALS_FROM) return 'validacion'
  return score.evidenced === score.total && clientsConfirm ? 'validado' : 'senales'
}

/** Fracción de clientes activos por mes desde el alta; el primer valor es el mes de alta. */
export const retentionCurve = (pmf: PmfState, churnPct: number, size: number): number[] =>
  Array.from({ length: size }, (_, age) => (age === 0 ? 1 : retentionAt(age, pmf.firstMonthRetentionPct / 100, churnPct / 100)))
