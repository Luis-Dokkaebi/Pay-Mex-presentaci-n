import { ChartFrame } from '../../components/charts/ChartFrame'
import { SERIES } from '../../components/charts/scale'
import { Select, Slider } from '../../components/controls'
import { EvidenceStatusBadge } from '../../components/EvidenceStatusBadge'
import type { Cap } from '../../model/capTable'
import { pct, times, usdShort } from '../../model/format'
import { useStore } from '../../state/store'

const HOLDERS: { key: keyof Cap; label: string; color: string }[] = [
  { key: 'founders', label: 'Fundadores y equipo', color: SERIES.blue },
  { key: 'initial', label: 'Inversionista inicial', color: SERIES.orange },
  { key: 'pool', label: 'Pool de opciones', color: SERIES.aqua },
  { key: 'seriesA', label: 'Nuevos inversionistas Serie A', color: SERIES.yellow },
  { key: 'others', label: 'Otros accionistas', color: SERIES.magenta },
]
const MIN_LABEL_SHARE = 0.09

export function CapTableControls() {
  const { state, derived: d, patch } = useStore()
  const a = state.seriesA
  return (
    <>
      <h2>Decisión en la Serie A</h2>
      <Select
        label="El inversionista inicial" value={a.participation}
        options={[{ value: 'diluye', label: 'No participa y se diluye' }, { value: 'prorrata', label: 'Mantiene su porcentaje (pro rata)' }, { value: 'secundaria', label: 'Vende una parte (secundaria)' }]}
        onChange={(participation) => patch('seriesA', { participation })}
      />
      {a.participation === 'prorrata' && <p className="callout">Capital adicional requerido: <b>{usdShort(d.proRataCost)}</b></p>}
      {a.participation === 'secundaria' && (
        <>
          <Slider label="Parte de su posición que vende" unit="%" value={a.secondaryPct} min={1} max={100} onChange={(v) => patch('seriesA', { secondaryPct: v })} />
          <p className="callout">Efectivo hipotético: <b>{usdShort(d.secondaryCash)}</b>. Requiere comprador y autorización.</p>
        </>
      )}
      <Slider label="Capital de la Serie A" unit="M USD" value={a.raise / 1e6} min={1} max={50} step={0.5} onChange={(v) => patch('seriesA', { raise: Math.round(v * 1e6) })} />
      {a.method === 'multiplo'
        ? <Slider label="Múltiplo de ARR" unit="x" value={a.multiple} min={1} max={30} step={0.5} onChange={(v) => patch('seriesA', { multiple: v })} />
        : <Slider label="Equity ofrecido" unit="%" value={a.stakePct} min={1} max={50} step={0.5} onChange={(v) => patch('seriesA', { stakePct: v })} />}
      <Slider label="Ampliación del pool" unit="%" value={a.poolIncreasePct} min={0} max={20} step={0.5} onChange={(v) => patch('seriesA', { poolIncreasePct: v })} />
      <h2>Segundo tramo</h2>
      <Slider label="Monto" unit="M USD" value={state.tranche.amount / 1e6} min={0} max={20} step={0.5} onChange={(v) => patch('tranche', { amount: Math.round(v * 1e6) })} />
      <Slider label="Pre-money de esa ronda" unit="M USD" value={state.tranche.preMoney / 1e6} min={5} max={300} onChange={(v) => patch('tranche', { preMoney: Math.round(v * 1e6) })} />
    </>
  )
}

export function CapTableCharts() {
  const { derived: d } = useStore()
  if (d.stages.length === 0) return <p className="empty">Inversionista, pool y otros accionistas superan 100%. Reduce alguno en el bloque Inversión.</p>
  const lines = [
    { label: 'Valuación post-money', value: (i: number) => usdShort(d.stages[i].post) },
    { label: 'Capital invertido acumulado', value: (i: number) => usdShort(d.stages[i].invested) },
    { label: 'Valor en papel', value: (i: number) => usdShort(d.stages[i].paperValue) },
    { label: 'Efectivo de secundaria', value: (i: number) => (d.stages[i].cashReceived ? usdShort(d.stages[i].cashReceived) : 'Ninguno') },
    { label: 'MOIC teórico no realizado', value: (i: number) => times(d.stages[i].moic, 2) },
  ]
  const rows = HOLDERS.map((h) => [h.label, ...d.stages.map((s) => pct(s.cap[h.key], 2))])
  return (
    <>
      <ChartFrame
        title="Participación por etapa" kind="simulacion" source="cap table del modelo" period="ronda inicial a Serie A" unit="% del capital" assumption="una sola clase de acciones"
        legend={HOLDERS.map((h) => ({ label: h.label, color: h.color }))}
        table={{ head: ['Accionista', ...d.stages.map((s) => s.label)], rows }}
      >
        <ul className="stacks">
          {d.stages.map((s) => (
            <li key={s.id}>
              <span>{s.label}{s.id === 'tramo2' && <small>condicionado</small>}</span>
              <div className="stack" role="img" aria-label={HOLDERS.map((h) => `${h.label} ${pct(s.cap[h.key])}`).join(', ')}>
                {HOLDERS.filter((h) => s.cap[h.key] > 0.0005).map((h) => (
                  <span key={h.key} style={{ width: `${s.cap[h.key] * 100}%`, background: h.color }} title={`${h.label}: ${pct(s.cap[h.key], 2)}`}>
                    {s.cap[h.key] >= MIN_LABEL_SHARE && pct(s.cap[h.key], 0)}
                  </span>
                ))}
              </div>
            </li>
          ))}
        </ul>
      </ChartFrame>

      <h3>Cap table y resultado teórico del inversionista inicial</h3>
      <div className="table-wrap" tabIndex={0} role="region" aria-label="Cap table">
        <table>
          <thead><tr><th scope="col">Concepto</th>{d.stages.map((s) => <th key={s.id} scope="col">{s.label}</th>)}</tr></thead>
          <tbody>
            {rows.map((r) => <tr key={r[0]} className={r[0] === 'Inversionista inicial' ? 'row-current' : ''}>{r.map((c, i) => (i === 0 ? <th key={i} scope="row">{c}</th> : <td key={i}>{c}</td>))}</tr>)}
            {lines.map((l, k) => <tr key={l.label} className={k === 0 ? 'row-split' : ''}><th scope="row">{l.label}</th>{d.stages.map((s, i) => <td key={s.id}>{l.value(i)}</td>)}</tr>)}
          </tbody>
        </table>
      </div>
      <div className="warning">
        <EvidenceStatusBadge kind="riesgo" label="Leer antes de decidir" />
        <ul>
          <li>El valor en papel no es liquidez y no existe retorno garantizado.</li>
          <li>La salida depende de una venta, IPO, recompra u otra transacción de liquidez.</li>
          <li>Las preferencias de liquidación pueden cambiar el reparto.</li>
          <li>La valuación de una ronda no es dinero recibido por el inversionista.</li>
        </ul>
      </div>
    </>
  )
}
