import { EvidenceStatusBadge } from '../../components/EvidenceStatusBadge'
import { buildInsights, executiveReading } from '../../model/insights'
import { months, pct, times, usd, usdShort } from '../../model/format'
import { useStore } from '../../state/store'
import type { PanelId } from '../Slide05InvestorSimulator'

/** Lectura permanente: cualquier control de cualquier bloque se refleja aquí. */
export function ReadingPanel({ open, onOpen }: { open: PanelId; onOpen: (id: PanelId) => void }) {
  const { state, derived: d } = useStore()
  const lastStage = d.stages.at(-1)
  const fits = d.activeChannels.filter((r) => r.checks.every((c) => c.pass)).length
  const kpis: { panel: PanelId; label: string; value: string }[] = [
    { panel: 'cac', label: 'CAC', value: usd(d.unit.cac) },
    { panel: 'cac', label: 'LTV/CAC', value: times(d.unit.ltvCac) },
    { panel: 'cac', label: 'Payback', value: months(d.unit.payback, 2) },
    { panel: 'pmf', label: 'PMF con evidencia', value: `${d.pmf.evidenced} de ${d.pmf.total}` },
    { panel: 'canales', label: 'Canales que cumplen', value: `${fits} de ${d.activeChannels.length}` },
    { panel: 'arr', label: 'ARR al mes 36', value: usdShort(d.last.arr) },
    { panel: 'capital', label: 'Meses de caja', value: d.runway === null ? 'Sin dato' : d.runway.toFixed(1) },
    { panel: 'serieA', label: 'Serie A pre-money', value: usdShort(d.terms?.pre ?? null) },
    { panel: 'dilucion', label: 'Inversionista al final', value: pct(lastStage?.cap.initial ?? null, 2) },
    { panel: 'dilucion', label: 'MOIC teórico', value: times(lastStage?.moic ?? null, 2) },
  ]
  return (
    <aside className="sim-reading" aria-label="Lectura ejecutiva">
      <ul className="kpis">
        {kpis.map((k) => (
          <li key={k.label}><button type="button" aria-current={k.panel === open || undefined} onClick={() => onOpen(k.panel)}><span>{k.label}</span><strong>{k.value}</strong></button></li>
        ))}
      </ul>
      <h2>Lectura ejecutiva</h2>
      <p aria-live="polite">{executiveReading(state, d)}</p>
      <h2>Alertas</h2>
      <ul className="insights">
        {buildInsights(state, d).map((i) => (
          <li key={i.id}><EvidenceStatusBadge kind={i.level === 'ok' ? 'verificado' : i.level} label={i.level === 'ok' ? 'Listo' : i.level === 'riesgo' ? 'Riesgo' : 'Pendiente'} /><span>{i.text}</span></li>
        ))}
      </ul>
    </aside>
  )
}
