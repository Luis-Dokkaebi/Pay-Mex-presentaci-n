import { ChartFrame } from '../../components/charts/ChartFrame'
import { NumField, Slider } from '../../components/controls'
import { EvidenceStatusBadge } from '../../components/EvidenceStatusBadge'
import { ROUND_TERMS } from '../../content/pitch'
import { termsByPreMoney } from '../../model/capTable'
import { safeDiv, valuationFromArr } from '../../model/finance'
import { months, pct, times, usdShort } from '../../model/format'
import { useStore } from '../../state/store'
import { CapStacks, HOLDERS, holderRows } from '../investor/CapStacks'

const EXAMPLES = [{ arr: 2.5e6, multiple: 5 }, { arr: 5e6, multiple: 8 }, { arr: 10e6, multiple: 10 }]
const roundTo = (value: number, digits: number) => Math.round(value * 10 ** digits) / 10 ** digits

export function RoundsSection() {
  const { state, derived: d, patch } = useStore()
  const { tranche, seriesA, quality } = state
  const second = termsByPreMoney(tranche.preMoney, tranche.amount)
  const stage = (id: string) => d.stages.find((s) => s.id === id)?.cap ?? null
  const [before, after] = [stage('inicial'), stage('tramo2')]
  const growth = safeDiv(d.projection[35].arr - d.projection[23].arr, d.projection[23].arr)
  const useManualArr = (manualArr: number, multiple: number) => patch('seriesA', { arrSource: 'manual', method: 'multiplo', manualArr, multiple })
  const setPreMoney = (value: number | null) => {
    const multiple = value === null ? null : safeDiv(value * 1e6, d.exitArr)
    if (multiple !== null && multiple > 0) patch('seriesA', { method: 'multiplo', multiple: roundTo(multiple, 2) })
  }

  return (
    <>
      <div className="pitch-split">
        <section>
          <h3>Segundo tramo</h3>
          <Slider label="Pre-money del segundo tramo" unit="M USD" value={tranche.preMoney / 1e6} min={5} max={300} hint="No se asume el mismo precio que en el primer tramo." onChange={(v) => patch('tranche', { preMoney: Math.round(v * 1e6), simulate: true })} />
          <Slider label="Capital del segundo tramo" unit="M USD" value={tranche.amount / 1e6} min={0} max={20} step={0.5} onChange={(v) => patch('tranche', { amount: Math.round(v * 1e6), simulate: true })} />
          <dl className="summary">
            <div><dt>Equity nuevo (capital / post-money)</dt><dd>{pct(second?.sold ?? null, 2)}</dd></div>
            <div><dt>Fundadores y equipo</dt><dd>{pct(before?.founders ?? null, 2)} a {pct(after?.founders ?? null, 2)}</dd></div>
            <div><dt>Inversionista inicial</dt><dd>{pct(before?.initial ?? null, 2)} a {pct(after?.initial ?? null, 2)}</dd></div>
          </dl>
          <p className="note">{tranche.buyer === 'inicial' ? 'Supone que el mismo inversionista compra el segundo tramo.' : 'Supone que otro inversionista compra el segundo tramo.'} Se cambia en Hitos, más abajo.</p>
        </section>

        <section>
          <h3>Serie A</h3>
          <p className="equation" aria-live="polite">
            <span><b>{usdShort(d.exitArr)}</b><small>ARR</small></span>
            <i>×</i>
            <span><b>{times(d.terms?.impliedMultiple ?? null)}</b><small>múltiplo</small></span>
            <i>=</i>
            <span className="result"><b>{usdShort(d.terms?.pre ?? null)}</b><small>valor ilustrativo</small></span>
          </p>
          <div className="examples" role="group" aria-label="Ejemplos simulados">
            {EXAMPLES.map((e) => (
              <button key={e.arr} type="button" className="btn" aria-pressed={seriesA.arrSource === 'manual' && seriesA.method === 'multiplo' && seriesA.manualArr === e.arr && seriesA.multiple === e.multiple} onClick={() => useManualArr(e.arr, e.multiple)}>
                {usdShort(e.arr)} × {e.multiple} = {usdShort(valuationFromArr(e.arr, e.multiple))}
              </button>
            ))}
            {seriesA.arrSource === 'manual' && <button type="button" className="link" onClick={() => patch('seriesA', { arrSource: 'modelo' })}>Volver al ARR del modelo</button>}
          </div>
          <div className="field-grid">
            <NumField label="ARR de la ronda" unit="M USD" step={0.1} max={100} value={roundTo(d.exitArr / 1e6, 2)} onChange={(v) => v !== null && patch('seriesA', { arrSource: 'manual', manualArr: Math.round(v * 1e6) })} />
            <NumField label="Múltiplo elegido" unit="x" step={0.5} min={0.5} max={50} value={roundTo(d.terms?.impliedMultiple ?? 0, 2)} onChange={(v) => v !== null && patch('seriesA', { method: 'multiplo', multiple: v })} />
            <NumField label="Capital solicitado" unit="M USD" step={0.5} max={100} value={seriesA.raise / 1e6} onChange={(v) => v !== null && patch('seriesA', { raise: Math.round(v * 1e6) })} />
            <NumField label="Pre-money solicitada" unit="M USD" step={1} max={1000} value={d.terms ? roundTo(d.terms.pre / 1e6, 2) : null} onChange={setPreMoney} />
            <NumField label="Retención neta (NRR)" unit="%" max={300} value={quality.nrrPct} onChange={(nrrPct) => patch('quality', { nrrPct })} />
            <NumField label="Peso del mayor cliente" unit="%" max={100} value={quality.concentrationPct} onChange={(concentrationPct) => patch('quality', { concentrationPct })} />
          </div>
          <dl className="summary">
            <div><dt>Crecimiento del último año</dt><dd>{pct(growth, 0)}</dd></div>
            <div><dt>Margen bruto</dt><dd>{pct(d.active.marginPct / 100)}</dd></div>
            <div><dt>Payback</dt><dd>{months(d.unit.payback, 2)}</dd></div>
          </dl>
          <p className="warning"><EvidenceStatusBadge kind="simulacion" /> Múltiplos ilustrativos, no comparables ni promesa de valor. NRR y concentración pesan en la negociación; no mueven el múltiplo solos.</p>
        </section>
      </div>

      {d.stages.length === 0 ? <p className="empty">Los porcentajes superan 100%. Reduce el equity, el pool u otros accionistas.</p> : (
        <ChartFrame
          title="Quién tiene cuánto en cada ronda" kind="simulacion" source="cap table del modelo" period="primer tramo a Serie A" unit="% del capital" assumption="una sola clase de acciones"
          legend={HOLDERS.map((h) => ({ label: h.label, color: h.color }))}
          table={{ head: ['Accionista', ...d.stages.map((s) => s.label)], rows: holderRows(d.stages) }}
        >
          <CapStacks stages={d.stages} />
        </ChartFrame>
      )}
      <dl className="terms">{ROUND_TERMS.map((t) => <div key={t.name}><dt>{t.name}</dt><dd>{t.text}</dd></div>)}</dl>
    </>
  )
}
