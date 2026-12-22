import type { EvidenceKind, Instrument, MilestoneStatus, ModuleStatus, PmfStage, ScenarioId, TechStatus, TrustLevel } from '../state/types'

export const EVIDENCE: Record<EvidenceKind, { label: string; glyph: string }> = {
  verificado: { label: 'Verificado', glyph: '✓' },
  reportado: { label: 'Reportado por el equipo', glyph: '●' },
  estimado: { label: 'Estimado', glyph: '≈' },
  hipotesis: { label: 'Hipótesis', glyph: '?' },
  objetivo: { label: 'Objetivo', glyph: '◎' },
  simulacion: { label: 'Simulación', glyph: '~' },
  pendiente: { label: 'Validación pendiente', glyph: '○' },
  riesgo: { label: 'Riesgo', glyph: '!' },
}

export const TRUST: Record<TrustLevel, string> = {
  verificado: 'Verificado con documento',
  reportado: 'Reportado por el equipo',
  estimado: 'Estimado',
  simulacion: 'Simulado',
  pendiente: 'Pendiente',
}

export const SCENARIOS: Record<ScenarioId, string> = { conservador: 'Conservador', base: 'Base', acelerado: 'Acelerado' }

export const MILESTONE_STATUS: Record<MilestoneStatus, string> = {
  'no-iniciado': 'No iniciado',
  'en-ejecucion': 'En ejecución',
  evidencia: 'Evidencia disponible',
  auditoria: 'Pendiente de auditoría',
  validado: 'Validado por tercero',
}

export const MODULE_STATUS: Record<ModuleStatus, string> = {
  disponible: 'Disponible',
  piloto: 'Piloto',
  desarrollo: 'En desarrollo',
  roadmap: 'Roadmap',
  licencia: 'Sujeto a licencia o alianza',
}

export const TECH_STATUS: Record<TechStatus, string> = {
  reportado: 'Reportado por el equipo',
  hipotesis: 'Hipótesis de arquitectura',
  prototipo: 'Prototipo',
  piloto: 'Piloto',
  produccion: 'Producción verificada',
  auditoria: 'Pendiente de auditoría',
}

export const PMF_STAGE: Record<PmfStage, string> = {
  problema: 'Problema validado',
  solucion: 'Solución validada',
  pago: 'Disposición a pagar validada',
  retencion: 'Retención validada',
  evaluacion: 'PMF en evaluación',
  respaldado: 'PMF respaldado por evidencia',
}

export const INSTRUMENT: Record<Instrument, string> = {
  equity: 'Equity primario',
  safe: 'SAFE',
  nota: 'Nota convertible',
  definir: 'Por definir',
}

export const options = <K extends string>(labels: Record<K, string>) =>
  (Object.entries(labels) as [K, string][]).map(([value, label]) => ({ value, label }))
