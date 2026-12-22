import { useState, type ReactNode } from 'react'
import type { EvidenceKind } from '../../state/types'
import { useStore } from '../../state/store'
import { EvidenceStatusBadge } from '../EvidenceStatusBadge'

export interface TableData {
  head: string[]
  rows: (string | number)[][]
}

interface Props {
  title: string
  kind: EvidenceKind
  source: string
  period: string
  unit: string
  assumption: string
  table: TableData
  legend?: { label: string; color: string; dashed?: boolean }[]
  children: ReactNode
}

/** Marco común: ninguna gráfica se muestra sin fuente, periodo, unidad, estado, supuesto y fecha. */
export function ChartFrame({ title, kind, source, period, unit, assumption, table, legend, children }: Props) {
  const { state } = useStore()
  const [showTable, setShowTable] = useState(false)
  return (
    <figure className="chart">
      <figcaption className="chart-head">
        <h3>{title}</h3>
        <EvidenceStatusBadge kind={kind} />
        <button type="button" className="link" aria-pressed={showTable} onClick={() => setShowTable((v) => !v)}>
          {showTable ? 'Ver gráfica' : 'Ver tabla'}
        </button>
      </figcaption>
      {legend && !showTable && (
        <ul className="legend">
          {legend.map((l) => (
            <li key={l.label}><span className="key" style={{ background: l.color }} aria-hidden="true" />{l.label}</li>
          ))}
        </ul>
      )}
      {showTable ? <DataTable {...table} /> : children}
      <p className="chart-meta">
        Fuente: {source} · Periodo: {period} · Unidad: {unit} · Supuesto: {assumption} · Actualizado: {state.updatedAt}
      </p>
    </figure>
  )
}

export const DataTable = ({ head, rows }: TableData) => (
  <div className="table-wrap" tabIndex={0} role="region" aria-label="Tabla de datos">
    <table>
      <thead><tr>{head.map((h) => <th key={h} scope="col">{h}</th>)}</tr></thead>
      <tbody>
        {rows.map((row, i) => (
          <tr key={i}>{row.map((cell, j) => (j === 0 ? <th key={j} scope="row">{cell}</th> : <td key={j}>{cell}</td>))}</tr>
        ))}
      </tbody>
    </table>
  </div>
)
