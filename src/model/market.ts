/** Escala México-China. El volumen facilitado nunca es ingreso de Pay Mex. */
export const CAPTURE_OPTIONS = [0.1, 0.5, 1, 5, 10, 30]
export const TAKE_RATE_OPTIONS = [0.1, 0.5, 1, 2, 3, 5]

const points = (value: number) => Math.min(100, Math.max(0, value)) / 100

/** Volumen facilitado = volumen bilateral × porcentaje facilitado. Los porcentajes entran en puntos. */
export const facilitatedVolume = (volume: number, capturePct: number) => Math.max(0, volume) * points(capturePct)

/** Ingreso bruto transaccional = volumen facilitado × take rate. */
export const transactionIncome = (volume: number, capturePct: number, takeRatePct: number) =>
  facilitatedVolume(volume, capturePct) * points(takeRatePct)
