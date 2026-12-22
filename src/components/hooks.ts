import { useEffect, useLayoutEffect, useRef, useState } from 'react'

export function useWidth<T extends HTMLElement>(initial = 640) {
  const ref = useRef<T>(null)
  const [width, setWidth] = useState(initial)
  // Mide antes del primer pintado para que ninguna gráfica aparezca con un ancho provisional.
  useLayoutEffect(() => {
    const node = ref.current
    if (!node) return
    const initialWidth = Math.floor(node.getBoundingClientRect().width)
    if (initialWidth > 0) setWidth(initialWidth)
    const observer = new ResizeObserver(([entry]) => {
      const next = Math.floor(entry.contentRect.width)
      if (next > 0) setWidth(next)
    })
    observer.observe(node)
    return () => observer.disconnect()
  }, [])
  return [ref, width] as const
}

export function useMediaQuery(query: string): boolean {
  const [matches, setMatches] = useState(() => window.matchMedia(query).matches)
  useEffect(() => {
    const media = window.matchMedia(query)
    const listen = () => setMatches(media.matches)
    media.addEventListener('change', listen)
    return () => media.removeEventListener('change', listen)
  }, [query])
  return matches
}

/** Avanza un contador mientras `playing` sea verdadero; `delayFor` decide la pausa de cada paso. */
export function useStepper(total: number, delayFor: (step: number) => number) {
  const [step, setStep] = useState(0)
  const [playing, setPlaying] = useState(false)
  const delay = delayFor(step)
  useEffect(() => {
    if (!playing) return
    if (step >= total) {
      setPlaying(false)
      return
    }
    const timer = window.setTimeout(() => setStep((s) => Math.min(total, s + 1)), delay)
    return () => window.clearTimeout(timer)
  }, [playing, step, total, delay])
  return {
    step,
    playing,
    done: step >= total,
    toggle: () => {
      if (step >= total) setStep(0)
      setPlaying((p) => !p)
    },
    advance: () => { setPlaying(false); setStep((s) => Math.min(total, s + 1)) },
    goTo: (s: number) => { setPlaying(false); setStep(s) },
    restart: () => { setPlaying(false); setStep(0) },
  }
}
