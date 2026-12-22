import type { AppState } from '../state/types'
import type { Derived } from './derive'
import type { Maybe } from './finance'

type Cell = string | number | null

const FORMULA_START = /^[=+\-@\t\r]/

/** Escapa comillas y neutraliza textos que una hoja de cálculo leería como fórmula. */
export function csvCell(value: Cell): string {
  if (value === null) return ''
  if (typeof value === 'number') return Number.isFinite(value) ? String(Math.round(value * 1e4) / 1e4) : ''
  const safe = FORMULA_START.test(value) ? `'${value}` : value
  return /[",\n\r]/.test(safe) ? `"${safe.replaceAll('"', '""')}"` : safe
}

export function buildScenarioCsv(s: AppState, d: Derived, date: string): string {
  const a = d.active
  const result = (name: string, value: Maybe): Cell[] => ['Resultado', name, value, 'Simulación']
  const rows: Cell[][] = [
    ['Pay Mex: escenario exportado', date, s.scenarioId, 'SIMULACIÓN. No es promesa de retorno.'],
    [],
    ['Sección', 'Concepto', 'Valor', 'Estado'],
    ...Object.entries(a).map(([key, value]): Cell[] => ['Supuesto', key, value, 'Simulación']),
    ['Capital', 'Inversión inicial USD', s.capital.investment, 'Hipótesis'],
    ['Capital', 'Participación ofrecida %', s.capital.stakePct, 'Hipótesis'],
    ...s.capital.allocation.map((x): Cell[] => ['Uso de capital', x.name, x.pct, 'Simulación']),
    result('Post-money implícita USD', d.post),
    result('Pre-money implícita USD', d.pre),
    result('CAC USD', d.unit.cac),
    result('LTV simplificado USD', d.unit.ltv),
    result('LTV/CAC', d.unit.ltvCac),
    result('Payback meses', d.unit.payback),
    result('CAC mezclado de canales USD', d.blended),
    result('Clientes financiables', d.unit.affordable),
    ['Mercado', 'Volumen México-China USD', s.market.volume, 'Reportado'],
    ['Mercado', 'Porcentaje facilitado %', s.market.capturePct, 'Hipótesis'],
    ['Mercado', 'Take rate %', s.market.takeRatePct, 'Hipótesis'],
    ['Mercado', 'Volumen facilitado USD (no es ingreso)', d.facilitated, 'Simulación'],
    ['Mercado', 'Ingreso bruto transaccional USD (no es utilidad)', d.transactionIncome, 'Simulación'],
    result('Serie A pre-money USD', d.terms?.pre ?? null),
    result('Serie A post-money USD', d.terms?.post ?? null),
    [],
    ['Etapa', 'Fundadores', 'Inversionista inicial', 'Pool', 'Serie A', 'Otros', 'Post-money USD', 'Valor en papel USD', 'MOIC teórico'],
    ...d.stages.map((x): Cell[] => [x.label, x.cap.founders, x.cap.initial, x.cap.pool, x.cap.seriesA, x.cap.others, x.post, x.paperValue, x.moic]),
    [],
    ['Mes', 'Clientes', 'Nuevos', 'Perdidos', 'ARPA USD', 'MRR suscripciones USD', 'MRR Kiilonova enterprise USD', 'MRR USD', 'ARR USD', 'Gasto de adquisición USD'],
    ...d.projection.map((r): Cell[] => [r.month, r.customers, r.newCustomers, r.lostCustomers, r.arpa, r.mrrSubscriptions, r.mrrEnterprise, r.mrr, r.arr, r.acquisitionSpend]),
    [],
    ['Dato del equipo', 'Valor', 'Nivel de confianza'],
    ...s.team.map((t): Cell[] => [t.label, t.value, t.level]),
  ]
  return rows.map((row) => row.map(csvCell).join(',')).join('\r\n')
}
