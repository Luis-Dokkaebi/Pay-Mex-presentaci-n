import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { derive, type Derived } from '../model/derive'
import { createDefaultState } from './defaults'
import { loadState, saveState } from './persist'
import type { AppState, ScenarioAssumptions } from './types'

type ObjectSlice = 'capital' | 'pmf' | 'tranche' | 'seriesA' | 'thresholds' | 'otherLines' | 'market' | 'quality' | 'kpiLog'
type ListSlice = 'channels' | 'runway' | 'team'

interface Store {
  state: AppState
  derived: Derived
  canSave: boolean
  update: (change: (s: AppState) => AppState) => void
  patch: <K extends ObjectSlice>(slice: K, change: Partial<AppState[K]>) => void
  patchItem: <K extends ListSlice>(slice: K, id: string, change: Partial<AppState[K][number]>) => void
  patchScenario: (change: Partial<ScenarioAssumptions>) => void
  reset: () => void
}

const StoreContext = createContext<Store | null>(null)
const today = () => new Date().toISOString().slice(0, 10)

export function StoreProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AppState>(loadState)
  const [canSave, setCanSave] = useState(true)
  const derived = useMemo(() => derive(state), [state])

  useEffect(() => {
    const timer = window.setTimeout(() => setCanSave(saveState(state)), 250)
    // Si la página se cierra o recarga antes de la pausa, guarda el último cambio.
    const flush = () => { saveState(state) }
    window.addEventListener('pagehide', flush)
    return () => {
      window.clearTimeout(timer)
      window.removeEventListener('pagehide', flush)
    }
  }, [state])

  const update = useCallback((change: (s: AppState) => AppState) => {
    setState((s) => ({ ...change(s), updatedAt: today() }))
  }, [])

  const patch = useCallback<Store['patch']>(
    (slice, change) => update((s) => ({ ...s, [slice]: { ...s[slice], ...change } })),
    [update],
  )

  const patchItem = useCallback<Store['patchItem']>(
    (slice, id, change) =>
      update((s) => ({
        ...s,
        [slice]: (s[slice] as { id: string }[]).map((item) => (item.id === id ? { ...item, ...change } : item)),
      })),
    [update],
  )

  const patchScenario = useCallback(
    (change: Partial<ScenarioAssumptions>) =>
      update((s) => ({
        ...s,
        scenarios: { ...s.scenarios, [s.scenarioId]: { ...s.scenarios[s.scenarioId], ...change } },
      })),
    [update],
  )

  const reset = useCallback(() => setState(createDefaultState()), [])

  const value = useMemo(
    () => ({ state, derived, canSave, update, patch, patchItem, patchScenario, reset }),
    [state, derived, canSave, update, patch, patchItem, patchScenario, reset],
  )
  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>
}

export function useStore(): Store {
  const store = useContext(StoreContext)
  if (!store) throw new Error('useStore requiere StoreProvider')
  return store
}

