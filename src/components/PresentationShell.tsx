import { useCallback, useEffect, useRef, useState } from 'react'
import { Slide01Opportunity } from '../slides/Slide01Opportunity'
import { Slide02Platform } from '../slides/Slide02Platform'
import { Slide03Kiilonova } from '../slides/Slide03Kiilonova'
import { Slide04BusinessModel } from '../slides/Slide04BusinessModel'
import { Slide05InvestorSimulator } from '../slides/Slide05InvestorSimulator'
import { Annex, type AnnexTab } from './Annex'
import { LogoMark, LogoWordmark } from './Logo'
import { SlideNavigation } from './SlideNavigation'

export interface SlideProps {
  goTo: (slide: number) => void
  openAnnex: (tab: AnnexTab) => void
}

const SLIDES = [
  { name: 'Problema', Component: Slide01Opportunity },
  { name: 'Solución', Component: Slide02Platform },
  { name: 'Tecnología', Component: Slide03Kiilonova },
  { name: 'Negocio', Component: Slide04BusinessModel },
  { name: 'Simulador', Component: Slide05InvestorSimulator },
]

const readHash = () => {
  const n = Number(window.location.hash.replace('#', ''))
  return Number.isInteger(n) && n >= 1 && n <= SLIDES.length ? n - 1 : 0
}

/** Las flechas no deben cambiar de diapositiva mientras alguien ajusta un control. */
const isEditing = (target: EventTarget | null) =>
  target instanceof HTMLElement && target.closest('input, select, textarea, dialog, [role="region"]') !== null

export function PresentationShell() {
  const [index, setIndex] = useState(readHash)
  const [annex, setAnnex] = useState<AnnexTab | null>(null)
  const main = useRef<HTMLElement>(null)

  const goTo = useCallback((next: number) => {
    const target = Math.min(SLIDES.length - 1, Math.max(0, next))
    window.location.hash = String(target + 1)
  }, [])

  useEffect(() => {
    const sync = () => {
      setIndex(readHash())
      window.scrollTo(0, 0)
      main.current?.focus({ preventScroll: true })
    }
    window.addEventListener('hashchange', sync)
    return () => window.removeEventListener('hashchange', sync)
  }, [])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (isEditing(e.target) || e.altKey || e.ctrlKey || e.metaKey) return
      if (e.key === 'ArrowRight' || e.key === 'PageDown') goTo(index + 1)
      if (e.key === 'ArrowLeft' || e.key === 'PageUp') goTo(index - 1)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [goTo, index])

  const { Component, name } = SLIDES[index]
  return (
    <>
      <header className="topbar">
        <div className="brand">
          <LogoMark className="brand-mark" />
          <LogoWordmark className="brand-word" />
          <span className="brand-tag">Kiilonova inside</span>
        </div>
        <SlideNavigation names={SLIDES.map((s) => s.name)} index={index} goTo={goTo} />
        <button type="button" className="btn" onClick={() => setAnnex('preguntas')}>Anexo</button>
        <div className="progress" role="progressbar" aria-label="Avance de la presentación" aria-valuemin={1} aria-valuemax={SLIDES.length} aria-valuenow={index + 1}>
          <span style={{ width: `${((index + 1) / SLIDES.length) * 100}%` }} />
        </div>
      </header>
      <main ref={main} tabIndex={-1} key={index} className={`slide slide-${index + 1}`} aria-label={`Diapositiva ${index + 1} de ${SLIDES.length}: ${name}`}>
        <Component goTo={goTo} openAnnex={setAnnex} />
      </main>
      {annex && <Annex tab={annex} onTab={setAnnex} onClose={() => setAnnex(null)} />}
    </>
  )
}
