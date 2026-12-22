import type { AppState } from './types'
import { createDefaultState } from './defaults'

const STORAGE_KEY = 'paymex-presentacion-v2'
const PREVIOUS_KEY = 'paymex-presentacion-v1'
const MAX_TEXT = 300

type Json = unknown

/**
 * Combina lo guardado con los valores de fábrica y descarta todo lo que no
 * coincida en tipo, para que un almacenamiento corrupto no rompa el modelo.
 */
export function mergeSafe<T>(fallback: T, saved: Json): T {
  if (Array.isArray(fallback)) {
    if (!Array.isArray(saved)) return fallback
    return fallback.map((item, i) => mergeSafe(item, saved[i])) as T
  }
  if (fallback !== null && typeof fallback === 'object') {
    if (saved === null || typeof saved !== 'object' || Array.isArray(saved)) return fallback
    const source = saved as Record<string, Json>
    return Object.fromEntries(
      Object.entries(fallback).map(([key, value]) => [key, mergeSafe(value, source[key])]),
    ) as T
  }
  if (typeof fallback === 'number') return (isValidNumber(saved) ? saved : fallback) as T
  if (fallback === null) return (isValidNumber(saved) ? saved : null) as T
  if (typeof fallback === 'string') return (typeof saved === 'string' ? saved.slice(0, MAX_TEXT) : fallback) as T
  return (typeof saved === typeof fallback ? saved : fallback) as T
}

const isValidNumber = (value: Json) => typeof value === 'number' && Number.isFinite(value) && value >= 0

/** La versión 1 repartía el capital en siete rubros: se conserva todo lo editado salvo ese reparto. */
function migratePrevious(defaults: AppState): AppState {
  const raw = window.localStorage.getItem(PREVIOUS_KEY)
  if (!raw) return defaults
  const merged = mergeSafe(defaults, JSON.parse(raw))
  return { ...merged, capital: { ...merged.capital, allocation: defaults.capital.allocation } }
}

export function loadState(): AppState {
  const defaults = createDefaultState()
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    const merged = raw ? mergeSafe(defaults, JSON.parse(raw)) : migratePrevious(defaults)
    return merged.scenarios[merged.scenarioId] ? merged : { ...merged, scenarioId: defaults.scenarioId }
  } catch {
    // Almacenamiento bloqueado o JSON inválido: la presentación arranca con los valores de fábrica.
    return defaults
  }
}

/** Devuelve `false` si el navegador no permite guardar. */
export function saveState(state: AppState): boolean {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
    return true
  } catch {
    return false
  }
}
