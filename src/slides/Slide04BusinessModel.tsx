import { useState } from 'react'
import type { SlideProps } from '../components/PresentationShell'
import { BarList, type Bar } from '../components/charts/BarList'
import { ChartFrame } from '../components/charts/ChartFrame'
import { LineChart } from '../components/charts/LineChart'
import { SERIES } from '../components/charts/scale'
import { NumField, Segmented } from '../components/controls'
import { EvidenceStatusBadge } from '../components/EvidenceStatusBadge'
import { Modal } from '../components/Modal'
import { SCENARIOS } from '../content/labels'
import { usd, usdShort } from '../model/format'
import { useStore } from '../state/store'
import type { AppState } from '../state/types'
import { MetricsPanel } from './MetricsPanel'

const IMAGE = { src: '/ecosistema-pay-mex.webp', width: 1312, height: 1199, alt: 'Ecosistema Pay Mex: pantallas de Trade, Payments, Créditos, Empeños, Metals, Safe y Solution conectadas a la capa operativa de Pay Mex, sobre el core de inteligencia y orquestación de Kiilonova.' }
const NOT_INCOME = ['GMV', 'Principal prestado', 'Metales en custodia', 'Fondos de clientes', 'Prendas', 'Contratos únicos como ARR']

type OtherLine = keyof AppState['otherLines']
const OTHER: { id: OtherLine; label: string }[] = [
  { id: 'pagos', label: 'Pagos y conciliación' },
  { id: 'importacion', label: 'Importación y documentación' },
  { id: 'creditos', label: 'Créditos' },
  { id: 'empenos', label: 'Empeños' },
]

export function Slide04BusinessModel({ goTo }: SlideProps) {
  const { state, derived, patch, patchScenario } = useStore()
  const [zoom, setZoom] = useState(false)
  const [month, setMonth] = useState<'12' | '24' | '36'>('12')
  const row = derived.projection[Number(month) - 1]
  const a = derived.active

  const bars: Bar[] = [
    { id: 'A', label: 'Software y suscripciones', value: row.mrrSubscriptions, color: SERIES.blue },
    { id: 'H', label: 'Solution y Kiilonova enterprise', value: row.mrrEnterprise, color: SERIES.blue },
    { id: 'B', label: 'Sourcing y servicios', value: row.services || null, color: SERIES.muted },
    { id: 'C', label: 'Margen de distribución', value: row.tradeIncome || null, color: SERIES.muted },
    ...OTHER.map((o) => ({ id: o.id, label: o.label, value: state.otherLines[o.id], color: SERIES.muted })),
  ]

  return (
    <>
      <div className="business-top">
        <div className="business-copy">
          <h1>Pay Mex mueve el negocio. Cada línea cobra por algo distinto.</h1>
          <p className="lead">El uso se vuelve ingreso repetible solo si software, servicios y finanzas se miden por separado.</p>
          <div className="not-income">
            <h2>Lo que nunca sumamos como ingreso</h2>
            <ul>{NOT_INCOME.map((n) => <li key={n}>{n}</li>)}</ul>
          </div>
          <MetricsPanel />
          <button type="button" className="btn btn-primary" onClick={() => goTo(4)}>Mover los supuestos en el simulador</button>
        </div>
        <figure className="ecosystem">
          <button type="button" onClick={() => setZoom(true)} aria-label="Ampliar imagen del ecosistema">
            <img {...IMAGE} />
          </button>
          <figcaption>
            <EvidenceStatusBadge kind="simulacion" label="Concepto visual" /> Pantallas demostrativas. Haz clic para ampliar. “Bank” es una denominación
            comercial propuesta, sujeta a licencias y socios regulados.
          </figcaption>
        </figure>
      </div>

      <div className="business-charts">
        <ChartFrame
          title="Ingreso mensual por línea" kind="simulacion" source="modelo y captura del equipo" period={`mes ${month}`} unit="USD al mes"
          assumption={`escenario ${SCENARIOS[state.scenarioId].toLowerCase()}`}
          legend={[{ label: 'Recurrente', color: SERIES.blue }, { label: 'No recurrente o variable', color: SERIES.muted }]}
          table={{ head: ['Línea', 'USD al mes'], rows: bars.map((b) => [b.label, usd(b.value)]) }}
        >
          <Segmented label="Mes mostrado" value={month} onChange={setMonth} options={[{ value: '12', label: 'Mes 12' }, { value: '24', label: 'Mes 24' }, { value: '36', label: 'Mes 36' }]} />
          <BarList bars={bars} format={(v) => usdShort(v)} />
        </ChartFrame>

        <ChartFrame
          title="Ingreso recurrente mes a mes" kind="simulacion" source="modelo de cohortes" period="36 meses" unit="USD de MRR"
          assumption={`churn de ${a.churnPct}% y ARPA inicial de ${usd(a.arpa)}`}
          legend={[{ label: 'Suscripciones', color: SERIES.blue }, { label: 'Kiilonova enterprise', color: SERIES.orange }]}
          table={{ head: ['Mes', 'Suscripciones', 'Kiilonova enterprise'], rows: derived.projection.map((r) => [r.month, usd(r.mrrSubscriptions), usd(r.mrrEnterprise)]) }}
        >
          <LineChart
            label="MRR mensual por suscripciones y Kiilonova enterprise" format={(v) => usdShort(v)}
            series={[
              { id: 'sub', label: 'Suscripciones', color: SERIES.blue, values: derived.projection.map((r) => r.mrrSubscriptions) },
              { id: 'ent', label: 'Kiilonova enterprise', color: SERIES.orange, values: derived.projection.map((r) => r.mrrEnterprise) },
            ]}
          />
        </ChartFrame>
      </div>

      <details className="capture">
        <summary>Capturar ingresos por línea (vacíos hasta que el equipo los concilie)</summary>
        <div className="field-grid">
          <NumField label="Sourcing y servicios" unit="USD/mes" value={a.servicesMonthly || null} onChange={(v) => patchScenario({ servicesMonthly: v ?? 0 })} />
          <NumField label="GMV mensual (no es ingreso)" unit="USD/mes" value={a.gmvMonthly || null} onChange={(v) => patchScenario({ gmvMonthly: v ?? 0 })} />
          <NumField label="Take rate" unit="%" max={100} step={0.1} value={a.takeRatePct || null} onChange={(v) => patchScenario({ takeRatePct: v ?? 0 })} />
          {OTHER.map((o) => <NumField key={o.id} label={o.label} unit="USD/mes" value={state.otherLines[o.id]} onChange={(v) => patch('otherLines', { [o.id]: v })} />)}
        </div>
        <p className="note">Créditos y Empeños registran solo intereses, comisiones o cargos permitidos. Nunca el principal ni el valor de la prenda.</p>
      </details>

      {zoom && <Modal title="Ecosistema Pay Mex" wide onClose={() => setZoom(false)}><img className="zoomed" {...IMAGE} /></Modal>}
    </>
  )
}
