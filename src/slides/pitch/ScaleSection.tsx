import { NumField } from '../../components/controls'
import { EvidenceStatusBadge } from '../../components/EvidenceStatusBadge'
import { CORRIDOR, MARKET_SOURCES } from '../../content/operations'
import { pct, usdShort } from '../../model/format'
import { CAPTURE_OPTIONS, facilitatedVolume, TAKE_RATE_OPTIONS, transactionIncome } from '../../model/market'
import { useStore } from '../../state/store'

const AMBITION = 30
/** Intensidad de un solo tono según el ingreso, en escala logarítmica. */
const shade = (value: number, min: number, max: number) =>
  max > min && min > 0 ? 0.06 + 0.5 * (Math.log(value / min) / Math.log(max / min)) : 0.06

export function ScaleSection() {
  const { state, derived: d, patch } = useStore()
  const { volume, capturePct, takeRatePct } = state.market
  const low = transactionIncome(volume, CAPTURE_OPTIONS[0], TAKE_RATE_OPTIONS[0])
  const high = transactionIncome(volume, CAPTURE_OPTIONS.at(-1)!, TAKE_RATE_OPTIONS.at(-1)!)

  return (
    <>
      <ol className="funnel" aria-live="polite">
        <li><span>Comercio México-China, 2025</span><strong>{usdShort(volume)}</strong><small>no es ingreso de Pay Mex</small></li>
        <li><span>Volumen facilitado, {pct(capturePct / 100)}</span><strong>{usdShort(d.facilitated)}</strong><small>valor de mercancía, no ingreso</small></li>
        <li className="funnel-end"><span>Ingreso bruto con take rate de {pct(takeRatePct / 100)}</span><strong>{usdShort(d.transactionIncome)}</strong><small>no es utilidad ni valuación</small></li>
      </ol>

      <div className="pitch-split scale-split">
        <section>
          <h3>Ingreso bruto al año según captura y take rate</h3>
          <div className="table-wrap" tabIndex={0} role="region" aria-label="Ingreso por captura y take rate">
            <table className="matrix">
              <thead><tr><th scope="col">Captura</th>{TAKE_RATE_OPTIONS.map((t) => <th key={t} scope="col">{t}%</th>)}</tr></thead>
              <tbody>
                {CAPTURE_OPTIONS.map((c) => (
                  <tr key={c}>
                    <th scope="row">{c}%{c === AMBITION && <small>ambición</small>}</th>
                    {TAKE_RATE_OPTIONS.map((t) => {
                      const income = transactionIncome(volume, c, t)
                      return (
                        <td key={t}>
                          <button
                            type="button" aria-pressed={c === capturePct && t === takeRatePct} style={{ background: `rgb(51 140 237 / ${shade(income, low, high)})` }}
                            aria-label={`Captura ${c}% y take rate ${t}%: ${usdShort(income)}`} onClick={() => patch('market', { capturePct: c, takeRatePct: t })}
                          >{usdShort(income).replace('US$', '')}</button>
                        </td>
                      )
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="note">Columnas: take rate. Valores en USD. Elige una celda o escribe tus porcentajes.</p>
        </section>
        <section>
          <h3>Supuestos</h3>
          <div className="field-grid">
            <NumField label="Volumen bilateral en USD" unit="mil M" step={0.1} max={2000} value={Math.round(volume / 1e8) / 10} onChange={(v) => v !== null && patch('market', { volume: Math.round(v * 1e9) })} />
            <NumField label="Porcentaje facilitado" unit="%" step={0.1} max={100} value={capturePct} onChange={(v) => v !== null && patch('market', { capturePct: v })} />
            <NumField label="Take rate del corredor" unit="%" step={0.1} max={100} value={takeRatePct} onChange={(v) => v !== null && patch('market', { takeRatePct: v })} />
          </div>
          <p className="warning"><EvidenceStatusBadge kind="objetivo" label="Ambición de largo plazo" /> El 30% equivaldría a {usdShort(facilitatedVolume(volume, AMBITION))} en mercancía. No es un pronóstico ni participación actual.</p>
          <p className="warning"><EvidenceStatusBadge kind="reportado" label="Prensa con datos de Banxico" /> En 2025 México importó US$133,271M de China y exportó US$10,215M. Fuentes: {MARKET_SOURCES.map((s, i) => <span key={s.url}>{i > 0 && ' y '}<a href={s.url} target="_blank" rel="noopener noreferrer">{s.label}</a></span>)}.</p>
        </section>
      </div>

      <section>
        <h3>Trece eslabones que hoy están fragmentados</h3>
        <ol className="corridor-steps">{CORRIDOR.map((c) => <li key={c}>{c}</li>)}</ol>
        <p className="note">Entrada: segmentos, categorías, importadores y canales concretos, con penetración y repetición medidas.</p>
      </section>
    </>
  )
}
