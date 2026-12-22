import type { EvidenceKind } from '../state/types'
import { BOTTLENECKS } from './flow'

export const PHASES = ['Detecta', 'Razona', 'Propone', 'Valida'] as const

export interface RunStep {
  bottleneckId: string
  moduleId: string
  agentId: string
  phase: (typeof PHASES)[number]
  kind: EvidenceKind
  text: string
}

type Script = [agentId: string, kind: EvidenceKind, text: string][]

/** Operación sintética: un contenedor de calzado, 2,400 pares, USD 30,000. */
export const RUN_CASE = 'Operación demo · 2,400 pares de calzado · USD 30,000'

const SCRIPTS: Record<string, Script> = {
  c1: [
    ['TRD-1', 'riesgo', 'Tres cotizaciones con mínimo, moneda e Incoterm distintos.'],
    ['TRD-3', 'simulacion', 'Las lleva a la misma base: USD por par, puesto en almacén.'],
    ['TRD-2', 'hipotesis', 'Propone al proveedor B: mayor precio de lista, menor costo total.'],
    ['TRD-2', 'simulacion', 'Guarda fuente y regla de cada comparación.'],
  ],
  c2: [
    ['SAF-1', 'riesgo', 'Anticipo en USD vence en 30 días, sin plan de tipo de cambio.'],
    ['SAF-2', 'simulacion', 'Compara el costo en pesos con y sin cobertura.'],
    ['SAF-3', 'hipotesis', 'Propone cotizar una cobertura parcial con contraparte autorizada.'],
    ['SAF-1', 'simulacion', 'Deja escrito el riesgo que sigue abierto.'],
  ],
  c3: [
    ['FIN-2', 'riesgo', 'El pago programado no coincide con la factura final.'],
    ['FIN-3', 'simulacion', 'Rastrea la diferencia hasta un flete cobrado dos veces.'],
    ['FIN-1', 'hipotesis', 'Prepara el pago corregido. No mueve dinero.'],
    ['FIN-2', 'simulacion', 'Liga pago, factura y embarque en un solo registro.'],
  ],
  c4: [
    ['SOL-1', 'riesgo', 'Factura: 2,400 pares. Lista de empaque: 2,040.'],
    ['SOL-3', 'simulacion', 'Detecta dígitos invertidos al revisar peso y número de cajas.'],
    ['SOL-2', 'hipotesis', 'Propone corregir la lista antes de enviarla al agente aduanal.'],
    ['SOL-1', 'simulacion', 'Conserva ambas versiones y el motivo del cambio.'],
  ],
  c5: [
    ['CRE-1', 'riesgo', 'La siguiente compra no tiene capital ni expediente.'],
    ['CRE-2', 'simulacion', 'Arma el expediente con la operación recién documentada.'],
    ['CRE-3', 'hipotesis', 'Sugiere un monto y explica qué variables pesaron.'],
    ['CRE-1', 'pendiente', 'Lo envía a revisión humana en una entidad autorizada.'],
  ],
  c6: [
    ['MET-2', 'riesgo', 'Una prenda aparece junto al inventario propio.'],
    ['MET-1', 'simulacion', 'Verifica peso, pureza y titular contra el folio.'],
    ['MET-3', 'hipotesis', 'Propone moverla al registro de garantías de clientes.'],
    ['MET-2', 'simulacion', 'Cierra la cadena de custodia. La prenda no suma al patrimonio.'],
  ],
}

export const RUN_STEPS: RunStep[] = BOTTLENECKS.flatMap((b) =>
  SCRIPTS[b.id].map(([agentId, kind, text], i) => ({
    bottleneckId: b.id, moduleId: b.moduleId, agentId, phase: PHASES[i], kind, text,
  })),
)
