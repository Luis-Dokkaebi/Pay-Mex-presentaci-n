import { useState } from 'react'
import { MODULE_STATUS } from '../../content/labels'
import { NOT_THE_SAME, OPERATIONS } from '../../content/operations'
import { REGULATORY_NOTE } from '../../content/modules'
import { useStore } from '../../state/store'

export function OperationsSection() {
  const { state } = useStore()
  const [id, setId] = useState(OPERATIONS[0].id)
  const op = OPERATIONS.find((o) => o.id === id) ?? OPERATIONS[0]
  const status = (statusFrom: string) => MODULE_STATUS[state.moduleStatus[statusFrom].hoy]
  return (
    <>
      <div className="ops">
        <ul className="ops-list" aria-label="Módulos de Pay Mex">
          {OPERATIONS.map((o) => (
            <li key={o.id}><button type="button" aria-pressed={o.id === id} onClick={() => setId(o.id)}><b>{o.name}</b><span>{o.line}</span></button></li>
          ))}
        </ul>
        <article className="ops-detail" aria-live="polite">
          <header><h3>{op.name}</h3><span>Estado propuesto: {status(op.statusFrom)}</span></header>
          <ul className={op.id === 'metals' ? 'ledgers' : 'ops-does'}>{op.does.map((x) => <li key={x}>{x}</li>)}</ul>
          <dl>
            <div><dt>Ingreso potencial</dt><dd>{op.income}</dd></div>
            <div><dt>Límite</dt><dd>{op.limit}</dd></div>
            {op.metrics && <div><dt>Se mide con</dt><dd>{op.metrics.join(', ')}. Sin operación real, sin cifras.</dd></div>}
          </dl>
        </article>
      </div>
      <section>
        <h3>Seis conceptos que no se mezclan</h3>
        <dl className="terms terms-3">{NOT_THE_SAME.map(([name, text]) => <div key={name}><dt>{name}</dt><dd>{text}</dd></div>)}</dl>
      </section>
      <p className="note">{REGULATORY_NOTE}</p>
    </>
  )
}
