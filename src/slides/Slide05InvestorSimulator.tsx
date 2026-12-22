import { useRef, useState, type ComponentType } from 'react'
import type { SlideProps } from '../components/PresentationShell'
import { Segmented } from '../components/controls'
import { EvidenceStatusBadge } from '../components/EvidenceStatusBadge'
import { options, SCENARIOS } from '../content/labels'
import { buildScenarioCsv } from '../model/csv'
import { useStore } from '../state/store'
import { PitchBlock } from './pitch/PitchBlock'
import { ArrCharts, ArrControls } from './investor/ARRProjectionPanel'
import { CacCharts, CacControls } from './investor/CACPanel'
import { CapitalCharts, CapitalControls } from './investor/CapitalAllocationPanel'
import { CapTableCharts, CapTableControls } from './investor/CapTablePanel'
import { ChannelCharts, ChannelControls } from './investor/ProductChannelFitPanel'
import { CompareScenarios } from './investor/CompareScenarios'
import { MilestoneCharts, MilestoneControls } from './investor/MilestonesPanel'
import { PmfCharts, PmfControls } from './investor/PMFPanel'
import { ReadingPanel } from './investor/ReadingPanel'
import { SeriesACharts, SeriesAControls } from './investor/SeriesARoundSimulator'

const PANELS = {
  capital: { label: 'Inversión', Controls: CapitalControls, Charts: CapitalCharts },
  cac: { label: 'CAC y LTV', Controls: CacControls, Charts: CacCharts },
  pmf: { label: 'PMF', Controls: PmfControls, Charts: PmfCharts },
  canales: { label: 'Canales', Controls: ChannelControls, Charts: ChannelCharts },
  arr: { label: 'ARR y MRR', Controls: ArrControls, Charts: ArrCharts },
  hitos: { label: 'Hitos y segundo tramo', Controls: MilestoneControls, Charts: MilestoneCharts },
  serieA: { label: 'Serie A', Controls: SeriesAControls, Charts: SeriesACharts },
  dilucion: { label: 'Dilución', Controls: CapTableControls, Charts: CapTableCharts },
} satisfies Record<string, { label: string; Controls: ComponentType; Charts: ComponentType }>

export type PanelId = keyof typeof PANELS

export function Slide05InvestorSimulator({ openAnnex }: SlideProps) {
  const { state, derived, update, reset, canSave } = useStore()
  const [panel, setPanel] = useState<PanelId>('capital')
  const [comparing, setComparing] = useState(false)
  const detail = useRef<HTMLElement>(null)
  const { Controls, Charts } = PANELS[panel]
  const openDetail = (id: PanelId) => {
    setPanel(id)
    detail.current?.scrollIntoView({ block: 'start' })
  }

  const download = () => {
    const date = new Date().toISOString().slice(0, 10)
    // El BOM permite que Excel lea los acentos.
    const blob = new Blob(['\uFEFF', buildScenarioCsv(state, derived, date)], { type: 'text/csv;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `pay-mex-escenario-${state.scenarioId}-${date}.csv`
    link.click()
    window.setTimeout(() => URL.revokeObjectURL(url), 1000)
  }

  return (
    <>
      <PitchBlock openAnnex={openAnnex} onDetail={openDetail} />

      <section className="detail" ref={detail} aria-labelledby="detalle-titulo">
        <div className="sim-head">
          <div>
            <h2 id="detalle-titulo">Si invertimos capital, ¿qué hitos podemos financiar y qué podría valer Pay Mex en Serie A?</h2>
            <p className="lead">Modelo editable. Los resultados son escenarios, no promesas de retorno.</p>
          </div>
          <div className="sim-actions">
            <EvidenceStatusBadge kind="simulacion" label="Simulado" />
            <Segmented label="Escenario" value={state.scenarioId} options={options(SCENARIOS)} onChange={(scenarioId) => update((s) => ({ ...s, scenarioId }))} />
            <button type="button" className="btn" onClick={() => setComparing(true)}>Comparar escenarios</button>
            <button type="button" className="btn" onClick={download}>Descargar escenario</button>
            <button type="button" className="btn" onClick={() => openAnnex('metodologia')}>Ver metodología</button>
            <button type="button" className="btn" onClick={reset}>Restablecer supuestos</button>
          </div>
        </div>

        <div className="sim-tabs" role="tablist" aria-label="Bloques del simulador">
          {(Object.keys(PANELS) as PanelId[]).map((id) => (
            <button key={id} type="button" role="tab" id={`tab-${id}`} aria-controls="sim-panel" aria-selected={id === panel} onClick={() => setPanel(id)}>{PANELS[id].label}</button>
          ))}
        </div>

        <div className="sim-grid" id="sim-panel" role="tabpanel" aria-labelledby={`tab-${panel}`}>
          <section className="sim-controls" aria-label="Controles y supuestos"><Controls /></section>
          <section className="sim-charts" aria-label="Gráficas"><Charts /></section>
          <ReadingPanel open={panel} onOpen={setPanel} />
        </div>

        {!canSave && <p className="note">Este navegador no permite guardar cambios. Descarga el escenario antes de cerrar.</p>}
        <p className="closing">
          La pregunta no es cuánto puede valer Pay Mex en una diapositiva. Es qué evidencia producimos con el capital, qué riesgos
          eliminamos y qué ingreso repetible demostramos antes de la siguiente ronda.
        </p>
      </section>
      {comparing && <CompareScenarios onClose={() => setComparing(false)} />}
    </>
  )
}
