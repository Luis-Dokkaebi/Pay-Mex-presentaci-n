const TOLERANCE = 0.05

export const allocationTotal = (percents: number[]) => percents.reduce((sum, p) => sum + p, 0)
export const isAllocationValid = (percents: number[]) =>
  percents.every((p) => p >= 0) && Math.abs(allocationTotal(percents) - 100) <= TOLERANCE

/** Reescala a 100% conservando proporciones; el residuo del redondeo va al rubro mayor. */
export function normalizeAllocation(percents: number[]): number[] {
  if (percents.length === 0) return []
  const total = allocationTotal(percents)
  if (total <= 0) return normalizeAllocation(percents.map(() => 1))
  const scaled = percents.map((p) => Math.round((Math.max(0, p) / total) * 1000) / 10)
  const residue = 100 - allocationTotal(scaled)
  const largest = scaled.indexOf(Math.max(...scaled))
  return scaled.map((p, i) => (i === largest ? Math.round((p + residue) * 10) / 10 : p))
}
