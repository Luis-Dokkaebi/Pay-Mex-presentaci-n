/** Marcas redondas entre 0 y el máximo. */
export function niceTicks(max: number, count = 4): number[] {
  if (!(max > 0)) return [0, 1]
  const raw = max / count
  const magnitude = Math.pow(10, Math.floor(Math.log10(raw)))
  const step = [1, 2, 2.5, 5, 10].map((m) => m * magnitude).find((s) => s >= raw) ?? raw
  const ticks: number[] = []
  for (let v = 0; v < max + step * 0.999; v += step) ticks.push(v)
  return ticks
}

export const SERIES = {
  blue: '#338ced', orange: '#e76624', aqua: '#00a888', yellow: '#d28e05',
  magenta: '#e24d8b', green: '#0aac23', violet: '#9887ef', muted: '#6d86ad',
}
export const CATEGORICAL = [SERIES.blue, SERIES.orange, SERIES.aqua, SERIES.yellow, SERIES.magenta, SERIES.green, SERIES.violet]
