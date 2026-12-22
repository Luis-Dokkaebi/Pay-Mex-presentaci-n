import { ChartFrame } from '../../components/charts/ChartFrame'
import { Waterfall, type WaterStep } from '../../components/charts/Waterfall'
import { Segmented, Slider } from '../../components/controls'
import { EvidenceStatusBadge } from '../../components/EvidenceStatusBadge'
import { MILESTONE_STATUS } from '../../content/labels'
import { arrNeededFor, valuationFromArr } from '../../model/finance'
import { months, pct, times, usd, usdShort } from '../../model/format'
import { useStore } from '../../state/store'

const MULTIPLES = [4, 6, 8, 10, 12, 15, 20]
const ARR_FACTORS = [0.5, 1, 2, 4]
const MUST_BE_TRUE = [
  'ARR varias veces mayor', 'Crecimiento acelerado', 'Retención alta y demostrada', 'Canales repetibles', 'Márgenes fuertes',
  'Integraciones difíciles de reemplazar', 'Ingresos de software recurrentes', 'Adopción comprobada de Kiilonova',
  'Riesgo regulatorio controlado', 'IP y titularidad auditadas',
]

export function SeriesAControls() {
  const { state, derived: d, patch } = useStore()
  const a = state.seriesA
  const set = (change: Partial<typeof a>) => patch('seriesA', change)
  return (
    <>
      <h2>ARR de salida</h2>
      <Segmented label="Origen del ARR" value={a.arrSource} options={[{ value: 'modelo', label: 'Del modelo' }, { value: 'manual', label: 'Manual' }]} onChange={(arrSource) => set({ arrSource })} />
      {a.arrSource === 'modelo'
        ? <Slider label="Mes de la Serie A" value={a.exitMonth} min={12} max={36} onChange={(v) => set({ exitMonth: v })} />
        : <Slider label="ARR de salida" unit="M USD" value={a.manualArr / 1e6} min={0.1} max={30} step={0.01} onChange={(v) => set({ manualArr: Math.round(v * 1e6) })} />}
      <h2>Términos de la ronda</h2>
      <Segmented label="Cómo se valora" value={a.method} options={[{ value: 'multiplo', label: 'Por múltiplo' }, { value: 'porcentaje', label: 'Por % ofrecido' }]} onChange={(method) => set({ method })} />
      {a.method === 'multiplo'
        ? <Slider label="Múltiplo de ARR" unit="x" value={a.multiple} min={1} max={30} step={0.5} hint="Escenario ilustrativo, no un comparable verificado." onChange={(v) => set({ multiple: v })} />
        : <Slider label="Equity ofrecido" unit="%" value={a.stakePct} min={1} max={50} step={0.5} onChange={(v) => set({ stakePct: v })} />}
      <Slider label="Capital a levantar" unit="M USD" value={a.raise / 1e6} min={1} max={50} step={0.5} onChange={(v) => set({ raise: Math.round(v * 1e6) })} />
      <Slider label="Ampliación del pool" unit="%" value={a.poolIncreasePct} min={0} max={20} step={0.5} onChange={(v) => set({ poolIncreasePct: v })} />
      <dl className="summary">
        <div><dt>ARR de salida</dt><dd>{usdShort(d.exitArr)}</dd></div>
        <div><dt>Múltiplo implícito</dt><dd>{times(d.terms?.impliedMultiple ?? null)}</dd></div>
      </dl>
    </>
  )
}

export function SeriesACharts() {
  const { state, derived: d } = useStore()
  const { terms, post } = d
  const multiple = state.seriesA.method === 'multiplo' ? state.seriesA.multiple : terms?.impliedMultiple ?? 0
  const needed = post === null ? null : arrNeededFor(post, multiple)
  const previous = d.stages.filter((s) => s.id !== 'serieA').at(-1)
  const growth = d.projection[23].arr > 0 ? d.projection[35].arr / d.projection[23].arr - 1 : null

  const bridge: WaterStep[] = !terms || !previous ? [] : [
    { id: 'inicial', label: 'Post-money|inicial', from: 0, to: d.stages[0].post, tone: 'total' },
    ...(previous.id === 'tramo2' ? [{ id: 't2', label: 'Post-money|2.º tramo', from: 0, to: previous.post, tone: 'total' as const }] : []),
    { id: 'cambio', label: 'Cambio de|valuación', from: previous.post, to: terms.pre, tone: terms.pre >= previous.post ? 'up' : 'down' },
    { id: 'capital', label: 'Capital|nuevo', from: terms.pre, to: terms.post, tone: 'up' },
    { id: 'post', label: 'Post-money|Serie A', from: 0, to: terms.post, tone: 'total' },
  ]
  const quality = [
    { label: 'ARR y crecimiento del último año', value: `${usdShort(d.last.arr)}, ${growth === null ? 'sin base' : `+${pct(growth, 0)}`}` },
    { label: 'Margen bruto', value: pct(d.active.marginPct / 100) },
    { label: 'Retención a seis meses', value: pct((d.goals[0].value) / 100, 0) },
    { label: 'CAC y payback', value: `${usd(d.unit.cac)}, ${months(d.unit.payback, 2)}` },
    { label: 'LTV/CAC', value: times(d.unit.ltvCac) },
  ]
  const pending = ['Retención neta y bruta', 'Concentración de clientes', 'Pipeline', 'Calidad de ingresos', 'Calidad de datos financieros', 'Seguridad y calidad técnica']

  return (
    <>
      <ul className="figures">
        <li><span>Pre-money ilustrativa</span><strong>{usdShort(terms?.pre ?? null)}</strong></li>
        <li><span>Post-money</span><strong>{usdShort(terms?.post ?? null)}</strong></li>
        <li><span>Vendido en la ronda</span><strong>{pct(terms?.sold ?? null)}</strong></li>
        <li><span>ARR que sostendría {usdShort(post)} a {times(multiple)}</span><strong>{usdShort(needed)}</strong></li>
      </ul>
      {!terms && <p className="warning"><EvidenceStatusBadge kind="riesgo" /> Con estos valores no se puede calcular la ronda. Revisa el ARR, el múltiplo o el porcentaje.</p>}

      {bridge.length > 0 && (
        <ChartFrame
          title="De la inversión inicial a la Serie A" kind="simulacion" source="modelo" period={`mes ${state.seriesA.exitMonth}`} unit="USD de valuación"
          assumption={`${times(multiple)} sobre ${usdShort(d.exitArr)} de ARR`}
          table={{ head: ['Paso', 'Desde', 'Hasta'], rows: bridge.map((s) => [s.label.replace('|', ' '), usdShort(s.from), usdShort(s.to)]) }}
        >
          <Waterfall label="Puente de valuación entre rondas" format={(v) => usdShort(v)} steps={bridge} />
        </ChartFrame>
      )}

      <h3>Valuación según ARR y múltiplo</h3>
      <div className="table-wrap" tabIndex={0} role="region" aria-label="Sensibilidad de la valuación">
        <table className="sensitivity">
          <thead><tr><th scope="col">Múltiplo</th>{ARR_FACTORS.map((f) => <th key={f} scope="col">{usdShort(d.exitArr * f)} ARR</th>)}</tr></thead>
          <tbody>
            {MULTIPLES.map((m) => (
              <tr key={m} className={m === multiple ? 'row-current' : ''}>
                <th scope="row">{m}x</th>
                {ARR_FACTORS.map((f) => {
                  const value = valuationFromArr(d.exitArr * f, m)
                  const reaches = post !== null && value >= post
                  return <td key={f} className={reaches ? 'reaches' : ''}>{usdShort(value)}{reaches && ' ✓'}</td>
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="note">✓ iguala o supera la valuación implícita inicial de {usdShort(post)}. Los múltiplos son escenarios ilustrativos.</p>

      <div className="chart-pair">
        <section>
          <h3>Qué tendría que ser cierto para una valuación superior</h3>
          <ul className="columns one">{MUST_BE_TRUE.map((m) => <li key={m}>{m}</li>)}</ul>
        </section>
        <section>
          <h3>Con qué se llega a la ronda</h3>
          <dl className="summary">
            {quality.map((q) => <div key={q.label}><dt>{q.label}</dt><dd>{q.value}</dd></div>)}
            {pending.map((p) => <div key={p}><dt>{p}</dt><dd className="muted">Sin dato</dd></div>)}
            <div><dt>Riesgo regulatorio</dt><dd className="muted">{MILESTONE_STATUS[state.runway.find((m) => m.id === 'regulacion')?.status ?? 'no-iniciado']}</dd></div>
          </dl>
          <p className="note">Estas métricas no cambian el múltiplo de forma automática. Decide tú cuánto pesan.</p>
        </section>
      </div>
    </>
  )
}
