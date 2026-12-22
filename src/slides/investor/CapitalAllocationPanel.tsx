import { ChartFrame } from '../../components/charts/ChartFrame'
import { Donut } from '../../components/charts/Donut'
import { CATEGORICAL } from '../../components/charts/scale'
import { NumField, Select, Slider, TextField, Toggle } from '../../components/controls'
import { EvidenceStatusBadge } from '../../components/EvidenceStatusBadge'
import { INSTRUMENT, options } from '../../content/labels'
import { normalizeAllocation } from '../../model/allocation'
import { num, pct, usd, usdShort } from '../../model/format'
import { useStore } from '../../state/store'
import type { AllocationItem } from '../../state/types'

export function CapitalControls() {
  const { state, patch } = useStore()
  const c = state.capital
  return (
    <>
      <h2>Ronda inicial</h2>
      <Slider label="Inversión inicial" unit="M USD" value={c.investment / 1e6} min={1} max={10} step={0.1} onChange={(v) => patch('capital', { investment: Math.round(v * 1e6) })} />
      <Slider label="Porcentaje ofrecido" unit="%" value={c.stakePct} min={1} max={25} step={0.5} hint="Post-money = inversión / porcentaje adquirido." onChange={(v) => patch('capital', { stakePct: v })} />
      <Select label="Instrumento" value={c.instrument} options={options(INSTRUMENT)} onChange={(instrument) => patch('capital', { instrument })} />
      {c.instrument !== 'equity' && <p className="note">Se aproxima como equity. La conversión real depende de tope, descuento e intereses.</p>}
      <Toggle label="Incluir pool de opciones" checked={c.includePool} onChange={(includePool) => patch('capital', { includePool })} />
      {c.includePool && <Slider label="Pool de opciones" unit="%" value={c.poolPct} min={0} max={25} step={0.5} onChange={(v) => patch('capital', { poolPct: v })} />}
      <Slider label="Otros accionistas" unit="%" value={c.othersPct} min={0} max={30} step={0.5} onChange={(v) => patch('capital', { othersPct: v })} />
      <h2>Caja</h2>
      <NumField label="Costos de transacción" unit="USD" value={c.transactionCosts} max={c.investment} onChange={(v) => patch('capital', { transactionCosts: v ?? 0 })} />
      <Slider label="Consumo mensual neto" unit="USD" value={c.monthlyBurn} min={50_000} max={600_000} step={5000} onChange={(v) => patch('capital', { monthlyBurn: v })} />
      <Slider label="Kiilonova dentro de producto" unit="%" value={c.kiilonovaSharePct} min={0} max={100} hint="Parte del rubro de producto que se dedica a la infraestructura interna Kiilonova." onChange={(v) => patch('capital', { kiilonovaSharePct: v })} />
    </>
  )
}

export function CapitalCharts() {
  const { state, derived: d, patch } = useStore()
  const c = state.capital
  const first = d.stages[0]
  const amount = (a: AllocationItem) => (c.investment * a.pct) / 100
  const setItem = (id: string, change: Partial<AllocationItem>) =>
    patch('capital', { allocation: c.allocation.map((a) => (a.id === id ? { ...a, ...change } : a)) })
  const normalize = () => {
    const next = normalizeAllocation(c.allocation.map((a) => a.pct))
    patch('capital', { allocation: c.allocation.map((a, i) => ({ ...a, pct: next[i] })) })
  }
  const kiilonova = (amount(c.allocation[0]) * c.kiilonovaSharePct) / 100

  return (
    <>
      <ul className="figures">
        <li><span>Pre-money implícita</span><strong>{usdShort(d.pre)}</strong></li>
        <li><span>Post-money implícita</span><strong>{usdShort(d.post)}</strong></li>
        <li><span>Inversionista</span><strong>{pct(first?.cap.initial ?? null)}</strong></li>
        <li><span>Fundadores y equipo</span><strong>{pct(first?.cap.founders ?? null)}</strong></li>
        <li><span>Caja disponible</span><strong>{usdShort(d.cash)}</strong></li>
      </ul>
      <p className="warning"><EvidenceStatusBadge kind="hipotesis" /> Es la valuación implícita de la propuesta, no una valuación independiente demostrada por ingresos, activos o comparables. Una ronda posterior puede diluir la participación.</p>

      <ChartFrame
        title="Uso del capital inicial" kind="simulacion" source="distribución sugerida" period="18 a 24 meses" unit="porcentaje y USD"
        assumption="sujeto a presupuesto aprobado, cotizaciones, hitos y estructura regulatoria"
        table={{ head: ['Rubro', '%', 'USD', 'Hito', 'Resultado', 'Responsable', 'Mes', 'Riesgo'], rows: c.allocation.map((a) => [a.name, a.pct, usd(amount(a)), a.milestone, a.result, a.owner, a.dueMonth, a.risk]) }}
      >
        <div className="allocation">
          <Donut
            label="Distribución del capital por rubro" center={usdShort(c.investment)} caption="inversión" format={(v) => `${num(v, 1)}%`}
            slices={c.allocation.map((a, i) => ({ id: a.id, label: a.name, value: a.pct, color: CATEGORICAL[i] }))}
          />
          <div className="allocation-list">
            {c.allocation.map((a, i) => (
              <details key={a.id}>
                <summary>
                  <span className="key" style={{ background: CATEGORICAL[i] }} aria-hidden="true" />
                  <span className="alloc-name">{a.name}</span>
                  <b>{usdShort(amount(a))}</b>
                  <span onClick={(e) => e.preventDefault()}>
                    <NumField label={`Porcentaje de ${a.name}`} hideLabel unit="%" max={100} step={0.5} value={a.pct} onChange={(v) => setItem(a.id, { pct: v ?? 0 })} />
                  </span>
                </summary>
                <div className="alloc-detail">
                  <p><b>Hito:</b> {a.milestone}. <b>Resultado:</b> {a.result}. <b>Riesgo:</b> {a.risk}.</p>
                  <TextField label="Responsable" value={a.owner} onChange={(owner) => setItem(a.id, { owner })} />
                  <NumField label="Fecha objetivo" unit="mes" min={1} max={36} value={a.dueMonth} onChange={(v) => setItem(a.id, { dueMonth: v ?? 1 })} />
                </div>
              </details>
            ))}
            <p className={d.allocationValid ? 'sum' : 'sum sum-bad'} role="status">
              Suma: {num(d.allocationTotal, 1)}%
              {!d.allocationValid && <button type="button" className="btn" onClick={normalize}>Ajustar a 100%</button>}
            </p>
          </div>
        </div>
      </ChartFrame>
      <p className="note">
        Kiilonova recibiría {usdShort(kiilonova)} como infraestructura interna. El capital de trabajo no fondea una cartera de Pay Mex Créditos: ese
        fondeo, las líneas y los recursos de terceros se presupuestan aparte.
      </p>
    </>
  )
}
