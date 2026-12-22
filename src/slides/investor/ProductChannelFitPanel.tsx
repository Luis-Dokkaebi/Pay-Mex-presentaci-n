import { useState } from 'react'
import { ChartFrame } from '../../components/charts/ChartFrame'
import { Scatter } from '../../components/charts/Scatter'
import { Select, Slider } from '../../components/controls'
import type { ChannelResult } from '../../model/channels'
import { num, pct, times, usd } from '../../model/format'
import { useStore } from '../../state/store'
import type { ChannelInput } from '../../state/types'
import { FAMILY_COLOR } from './families'

type NumericKey = { [K in keyof ChannelInput]: ChannelInput[K] extends number ? K : never }[keyof ChannelInput]

const FIELDS: { key: NumericKey; label: string; unit?: string; min: number; max: number; step?: number }[] = [
  { key: 'budget', label: 'Presupuesto mensual', unit: 'USD', min: 0, max: 20_000, step: 50 },
  { key: 'leads', label: 'Leads al mes', min: 0, max: 500 },
  { key: 'qualifiedPct', label: 'Leads calificados', unit: '%', min: 0, max: 100 },
  { key: 'demoPct', label: 'Calificado a demostración', unit: '%', min: 0, max: 100 },
  { key: 'proposalPct', label: 'Demostración a propuesta', unit: '%', min: 0, max: 100 },
  { key: 'closePct', label: 'Propuesta a cliente', unit: '%', min: 0, max: 100 },
  { key: 'cycleDays', label: 'Ciclo de venta', unit: 'días', min: 1, max: 240 },
  { key: 'commissionPct', label: 'Comisión del primer año', unit: '%', min: 0, max: 50 },
  { key: 'onboarding', label: 'Costo de onboarding', unit: 'USD', min: 0, max: 1000, step: 5 },
  { key: 'arpa', label: 'ARPA del canal', unit: 'USD', min: 20, max: 1000, step: 5 },
  { key: 'marginPct', label: 'Margen bruto', unit: '%', min: 5, max: 95 },
  { key: 'churnPct', label: 'Churn mensual', unit: '%', min: 0.1, max: 15, step: 0.1 },
  { key: 'capacity', label: 'Capacidad mensual', unit: 'clientes', min: 0, max: 50 },
]

export function ChannelControls() {
  const { state, patchItem } = useStore()
  const [id, setId] = useState(state.channels[0].id)
  const c = state.channels.find((x) => x.id === id) ?? state.channels[0]
  return (
    <>
      <h2>Canales activos</h2>
      <ul className="channel-toggles">
        {state.channels.map((x) => (
          <li key={x.id}><button type="button" aria-pressed={x.active} onClick={() => patchItem('channels', x.id, { active: !x.active })}>
            <span className="key" style={{ background: FAMILY_COLOR[x.family].color }} aria-hidden="true" />{x.short}
          </button></li>
        ))}
      </ul>
      <h2>Ajustar un canal</h2>
      <Select label="Canal" value={id} options={state.channels.map((x) => ({ value: x.id, label: x.name }))} onChange={setId} />
      {FIELDS.map((f) => (
        <Slider key={f.key} label={f.label} unit={f.unit} min={f.min} max={f.max} step={f.step} value={c[f.key]} onChange={(v) => patchItem('channels', c.id, { [f.key]: v })} />
      ))}
    </>
  )
}

const passed = (r: ChannelResult) => r.checks.filter((c) => c.pass).length

export function ChannelCharts() {
  const { state, derived: d } = useStore()
  const { ranking } = d
  const measured = d.activeChannels.filter((r) => r.cac !== null && r.ltvCac !== null)
  const rank = [
    { label: 'Menor CAC', r: ranking.lowestCac, value: usd(ranking.lowestCac?.cac ?? null) },
    { label: 'Mejor retención', r: ranking.bestRetention, value: `${pct(ranking.bestRetention?.retention6m ?? null, 0)} a 6 meses` },
    { label: 'Mejor LTV/CAC', r: ranking.bestLtvCac, value: times(ranking.bestLtvCac?.ltvCac ?? null) },
    { label: 'Más escalable', r: ranking.mostScalable, value: ranking.mostScalable ? `${num(ranking.mostScalable.input.capacity - ranking.mostScalable.customers, 1)} clientes de capacidad libre` : '' },
    { label: 'Mayor concentración', r: ranking.concentration, value: `${pct(ranking.concentrationShare, 0)} de los clientes nuevos` },
  ]
  return (
    <>
      <p className="note">Un canal encaja cuando consigue clientes adecuados con CAC sostenible, velocidad razonable y retención rentable.</p>
      <ChartFrame
        title="Mapa de canales: CAC contra LTV/CAC" kind="simulacion" source="embudo por canal" period="mensual" unit="USD y veces"
        assumption="el tamaño indica clientes nuevos al mes"
        legend={Object.values(FAMILY_COLOR).map((f) => ({ label: f.label, color: f.color }))}
        table={{ head: ['Canal', 'CAC', 'LTV/CAC', 'Clientes'], rows: measured.map((r) => [r.input.name, usd(r.cac), times(r.ltvCac), num(r.customers, 1)]) }}
      >
        <Scatter
          label="Dispersión de canales por CAC y LTV/CAC" xLabel="CAC (USD)" yLabel="LTV/CAC" formatX={(v) => usd(v)} formatY={(v) => `${num(v)}x`}
          target={{ value: state.thresholds.minLtvCac, label: `Referencia interna ${state.thresholds.minLtvCac}x` }}
          bubbles={measured.map((r) => ({
            id: r.input.id, label: r.input.short, x: r.cac ?? 0, y: r.ltvCac ?? 0, size: r.customers, color: FAMILY_COLOR[r.input.family].color,
            detail: [`CAC ${usd(r.cac)}`, `LTV/CAC ${times(r.ltvCac)}`, `${num(r.customers, 1)} clientes al mes`, `Cierre en ${r.input.cycleDays} días`],
          }))}
        />
      </ChartFrame>

      <ul className="ranking">
        {rank.map((x) => <li key={x.label}><span>{x.label}</span><strong>{x.r?.input.name ?? 'Sin dato'}</strong><small>{x.r ? x.value : ''}</small></li>)}
      </ul>

      <h3>Embudo y encaje por canal</h3>
      <div className="table-wrap" tabIndex={0} role="region" aria-label="Embudo por canal">
        <table>
          <thead><tr>{['Canal', 'Encaje', 'Leads', 'Calif.', 'Demos', 'Prop.', 'Clientes', 'Gasto', 'CAC', 'Cierre', 'Retención 6 m', 'ARPA', 'Payback, m'].map((h) => <th key={h} scope="col">{h}</th>)}</tr></thead>
          <tbody>
            {d.activeChannels.map((r) => (
              <tr key={r.input.id}>
                <th scope="row">{r.input.name}</th>
                <td title={r.checks.map((c) => `${c.pass ? '✓' : '×'} ${c.label}`).join('\n')}><b>{passed(r)} de {r.checks.length}</b></td>
                <td>{num(r.input.leads)}</td><td>{num(r.qualified, 1)}</td><td>{num(r.demos, 1)}</td><td>{num(r.proposals, 1)}</td><td>{num(r.customers, 1)}</td>
                <td>{usd(r.spend)}</td><td>{usd(r.cac)}</td><td>{r.input.cycleDays} d</td><td>{pct(r.retention6m, 0)}</td><td>{usd(r.input.arpa)}</td><td>{num(r.payback, 1)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="note">
        Encaje: CAC dentro del objetivo, LTV/CAC de {state.thresholds.minLtvCac}x, payback de {state.thresholds.maxPayback} meses, cierre en {state.thresholds.maxCycleDays} días y retención de {state.thresholds.minRetentionPct}% a seis meses. Son
        referencias internas editables. Ningún canal está validado todavía.
      </p>
    </>
  )
}
