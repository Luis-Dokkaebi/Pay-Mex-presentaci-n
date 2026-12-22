import { afterEach, describe, expect, it, vi } from 'vitest'
import { createDefaultState } from '../src/state/defaults'
import { loadState, saveState } from '../src/state/persist'

const stubStorage = (storage: Partial<Storage>) => vi.stubGlobal('window', { localStorage: storage })
const memory = (initial: string | null = null) => {
  const box = { value: initial }
  return { getItem: () => box.value, setItem: (_: string, v: string) => { box.value = v } }
}

describe('persistencia', () => {
  afterEach(() => vi.unstubAllGlobals())

  it('recupera lo que guardó', () => {
    stubStorage(memory())
    const state = createDefaultState()
    const changed = { ...state, capital: { ...state.capital, investment: 8_000_000 } }
    expect(saveState(changed)).toBe(true)
    expect(loadState().capital.investment).toBe(8_000_000)
  })
  it('usa los valores de fábrica cuando no hay nada guardado', () => {
    stubStorage(memory())
    expect(loadState().capital.investment).toBe(5_000_000)
  })
  it('usa los valores de fábrica cuando lo guardado está corrupto', () => {
    stubStorage(memory('{no es json'))
    expect(loadState().capital.investment).toBe(5_000_000)
  })
  it('vuelve al escenario inicial si el guardado no existe', () => {
    stubStorage(memory(JSON.stringify({ scenarioId: 'inexistente' })))
    expect(loadState().scenarioId).toBe(createDefaultState().scenarioId)
  })
  it('avisa cuando el navegador no permite guardar', () => {
    stubStorage({ setItem: () => { throw new Error('bloqueado') } })
    expect(saveState(createDefaultState())).toBe(false)
  })
})
