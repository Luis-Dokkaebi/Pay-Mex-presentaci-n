import type { Maybe } from './finance'

export const NO_DATA = 'Sin dato'

const number = (digits: number) =>
  new Intl.NumberFormat('es-MX', { maximumFractionDigits: digits, minimumFractionDigits: digits })

export const num = (v: Maybe, digits = 0) => (v === null || !Number.isFinite(v) ? NO_DATA : number(digits).format(v))
export const usd = (v: Maybe, digits = 0) => (v === null || !Number.isFinite(v) ? NO_DATA : `${v < 0 ? '−' : ''}US$${number(digits).format(Math.abs(v))}`)

/** Montos grandes: US$2.49M, US$18K. El prefijo evita confundir dólares con pesos. */
export function usdShort(v: Maybe): string {
  if (v === null || !Number.isFinite(v)) return NO_DATA
  const abs = Math.abs(v)
  const sign = v < 0 ? '−' : ''
  if (abs >= 1e6) return `${sign}US$${trim(abs / 1e6, abs >= 1e8 ? 0 : abs >= 1e7 ? 1 : 2)}M`
  if (abs >= 1e4) return `${sign}US$${trim(abs / 1e3, abs >= 1e5 ? 0 : 1)}K`
  return usd(v)
}

const trim = (v: number, digits: number) =>
  new Intl.NumberFormat('es-MX', { maximumFractionDigits: digits }).format(v)

/** Recibe una fracción: 0.05 se muestra como 5%. */
export const pct = (v: Maybe, digits = 1) =>
  v === null || !Number.isFinite(v) ? NO_DATA : `${trim(v * 100, digits)}%`
export const times = (v: Maybe, digits = 1) => (v === null || !Number.isFinite(v) ? NO_DATA : `${number(digits).format(v)}x`)
export const months = (v: Maybe, digits = 1) =>
  v === null || !Number.isFinite(v) ? NO_DATA : `${number(digits).format(v)} meses`
