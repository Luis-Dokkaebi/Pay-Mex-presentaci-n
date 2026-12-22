import type { EvidenceItem } from '../state/types'

const isHttpsUrl = (value: string) => {
  try {
    return new URL(value).protocol === 'https:'
  } catch {
    return false
  }
}

/** Un enlace https o el nombre de un documento cuentan como referencia; una cadena vacía no. */
export const safeEvidenceUrl = (value: string): string | null =>
  isHttpsUrl(value.trim()) ? value.trim() : null

export function missingEvidence(item: EvidenceItem): string[] {
  const missing: string[] = []
  if (!item.evidence.trim()) missing.push('documento')
  if (!item.date) missing.push('fecha')
  if (!item.owner.trim()) missing.push('responsable')
  if (!item.verifier.trim()) missing.push('verificador')
  return missing
}

/** Marcar un hito no basta: se valida solo con documento, fecha, responsable y verificador externo. */
export function isMilestoneValidated(item: EvidenceItem): boolean {
  const selfVerified =
    item.owner.trim() !== '' && item.owner.trim().toLowerCase() === item.verifier.trim().toLowerCase()
  return item.status === 'validado' && missingEvidence(item).length === 0 && !selfVerified
}
