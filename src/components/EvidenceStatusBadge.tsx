import { EVIDENCE } from '../content/labels'
import type { EvidenceKind } from '../state/types'

/** Etiqueta única para distinguir dato, hipótesis, objetivo, simulación, pendiente y riesgo. */
export function EvidenceStatusBadge({ kind, label }: { kind: EvidenceKind; label?: string }) {
  const { glyph, label: fallback } = EVIDENCE[kind]
  return (
    <span className={`badge badge-${kind}`}>
      <span aria-hidden="true">{glyph}</span> {label ?? fallback}
    </span>
  )
}
