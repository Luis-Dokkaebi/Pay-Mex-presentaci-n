import type {
  AllocationItem, AppState, ChannelInput, EvidenceItem, Horizon, KpiId, KpiRecord, ModuleStatus, RunwayMilestone,
  ScenarioAssumptions, TeamDatum,
} from './types'

/** Fecha de la versión de trabajo; cambia en cuanto alguien edita un supuesto. */
export const MODEL_DATE = '2026-12-22'
export const UNASSIGNED = 'Por asignar'

const BASE: ScenarioAssumptions = {
  initialCustomers: 0,
  newPerMonthY1: 9.8,
  newPerMonthY2: 22.6,
  newPerMonthY3: 53.1,
  arpa: 180,
  arpaStepY2: 40,
  arpaStepY3: 30,
  churnPct: 3,
  marginPct: 65,
  cac: 450,
  cacGrowthPct: 10,
  contractsM36: 10,
  contractStartMonth: 13,
  contractPrice: 2000,
  servicesMonthly: 0,
  servicesMarginPct: 40,
  gmvMonthly: 0,
  takeRatePct: 0,
}

const allocation: AllocationItem[] = [
  { id: 'producto', name: 'Kiilonova, ingeniería, seguridad y producto', pct: 30, milestone: 'Arquitectura auditable', result: 'Informe técnico independiente', owner: UNASSIGNED, dueMonth: 12, risk: 'Alcance mayor al equipo' },
  { id: 'crecimiento', name: 'Adquisición, ventas y alianzas', pct: 25, milestone: 'Uno o dos canales repetibles', result: 'CAC medido por canal', owner: UNASSIGNED, dueMonth: 15, risk: 'CAC mayor al esperado' },
  { id: 'operaciones', name: 'Integraciones, operaciones y logística', pct: 15, milestone: 'Integraciones estables', result: 'Operaciones completas con trazabilidad', owner: UNASSIGNED, dueMonth: 12, risk: 'Proveedor, calidad o aduana' },
  { id: 'cumplimiento', name: 'Legal, cumplimiento, auditoría e IP', pct: 10, milestone: 'Estructura regulatoria definida', result: 'Dictamen por módulo financiero', owner: UNASSIGNED, dueMonth: 9, risk: 'Plazos de autorización' },
  { id: 'talento', name: 'Equipo y operaciones', pct: 10, milestone: 'Puestos críticos cubiertos', result: 'Controles y reporte mensual', owner: UNASSIGNED, dueMonth: 6, risk: 'Dependencia de fundadores' },
  { id: 'trabajo', name: 'Capital de trabajo y contingencia', pct: 10, milestone: 'Ciclo de caja medido', result: 'Reserva usada solo con aprobación del consejo', owner: UNASSIGNED, dueMonth: 6, risk: 'Uso como fondeo de cartera' },
]

const channel = (c: Omit<ChannelInput, 'active'>): ChannelInput => ({ ...c, active: true })

const channels: ChannelInput[] = [
  channel({ id: 'directa', name: 'Venta directa B2B', short: 'Directa', family: 'directo', budget: 1400, leads: 40, qualifiedPct: 40, demoPct: 60, proposalPct: 60, closePct: 30, cycleDays: 75, commissionPct: 0, onboarding: 60, arpa: 240, marginPct: 65, churnPct: 2.5, capacity: 4 }),
  channel({ id: 'contadores', name: 'Despachos contables', short: 'Contadores', family: 'alianzas', budget: 450, leads: 22, qualifiedPct: 55, demoPct: 60, proposalPct: 65, closePct: 45, cycleDays: 40, commissionPct: 8, onboarding: 40, arpa: 190, marginPct: 65, churnPct: 2.2, capacity: 8 }),
  channel({ id: 'aduanales', name: 'Agentes aduanales', short: 'Aduanales', family: 'alianzas', budget: 400, leads: 16, qualifiedPct: 60, demoPct: 65, proposalPct: 65, closePct: 45, cycleDays: 45, commissionPct: 10, onboarding: 40, arpa: 220, marginPct: 65, churnPct: 2, capacity: 5 }),
  channel({ id: 'distribuidores', name: 'Distribuidores y mayoristas', short: 'Distribuidores', family: 'distribucion', budget: 500, leads: 18, qualifiedPct: 50, demoPct: 55, proposalPct: 60, closePct: 35, cycleDays: 60, commissionPct: 6, onboarding: 60, arpa: 210, marginPct: 60, churnPct: 3, capacity: 6 }),
  channel({ id: 'erp', name: 'Integradores ERP', short: 'ERP', family: 'alianzas', budget: 600, leads: 10, qualifiedPct: 55, demoPct: 60, proposalPct: 60, closePct: 35, cycleDays: 95, commissionPct: 12, onboarding: 80, arpa: 260, marginPct: 70, churnPct: 1.5, capacity: 3 }),
  channel({ id: 'asociaciones', name: 'Asociaciones empresariales', short: 'Asociaciones', family: 'alianzas', budget: 350, leads: 30, qualifiedPct: 30, demoPct: 45, proposalPct: 50, closePct: 30, cycleDays: 55, commissionPct: 0, onboarding: 40, arpa: 170, marginPct: 65, churnPct: 3.5, capacity: 5 }),
  channel({ id: 'referidos', name: 'Referidos', short: 'Referidos', family: 'directo', budget: 120, leads: 12, qualifiedPct: 65, demoPct: 70, proposalPct: 70, closePct: 50, cycleDays: 25, commissionPct: 5, onboarding: 40, arpa: 180, marginPct: 65, churnPct: 2.5, capacity: 3 }),
  channel({ id: 'contenido', name: 'Marketing digital y contenido', short: 'Contenido', family: 'directo', budget: 700, leads: 120, qualifiedPct: 20, demoPct: 35, proposalPct: 50, closePct: 25, cycleDays: 50, commissionPct: 0, onboarding: 30, arpa: 150, marginPct: 65, churnPct: 4.5, capacity: 12 }),
  channel({ id: 'asia', name: 'Proveedores y alianzas en Asia', short: 'Asia', family: 'distribucion', budget: 450, leads: 14, qualifiedPct: 35, demoPct: 50, proposalPct: 50, closePct: 30, cycleDays: 100, commissionPct: 0, onboarding: 80, arpa: 230, marginPct: 60, churnPct: 3.5, capacity: 4 }),
]

const runway: RunwayMilestone[] = [
  ['arquitectura', 'Producto y arquitectura auditables', 1, 12],
  ['integraciones', 'Integraciones empresariales estables', 3, 14],
  ['clientes', 'Clientes pagadores y contratos recurrentes', 1, 18],
  ['cohortes', 'Cohortes de retención', 4, 18],
  ['cac', 'CAC medido por canal', 3, 12],
  ['pmf', 'Product-Market Fit respaldado por evidencia', 6, 18],
  ['pcf', 'Product-Channel Fit en uno o dos canales', 8, 20],
  ['margen', 'Margen bruto medido por módulo', 4, 15],
  ['regulacion', 'Cumplimiento regulatorio y estructura legal', 1, 14],
  ['ip', 'Protección de IP y secretos industriales', 1, 9],
  ['gobierno', 'Gobierno corporativo y reporting', 1, 6],
  ['equipo', 'Equipo clave y controles financieros', 1, 8],
].map(([id, name, start, end]) => ({
  id: id as string, name: name as string, start: start as number, end: end as number, status: 'no-iniciado',
}))

const conditions: EvidenceItem[] = [
  'Auditoría técnica independiente de componentes críticos',
  'Pruebas de rendimiento, seguridad y recuperación',
  'Evidencia de funcionamiento en entornos reales',
  'Contratos de clientes y uso recurrente',
  'ARR conciliado con contabilidad y bancos',
  'CAC y retención por cohorte',
  'Validación de Product-Market Fit y Product-Channel Fit',
  'Inventario de secretos industriales y titularidad',
  'Contratos de confidencialidad y cesión de IP',
  'Licencias con alcance, duración, territorio y contraprestación',
  'Revisión legal y regulatoria de los módulos financieros',
  'Gobierno corporativo y reporting de inversionistas',
].map((name, i) => ({ id: `c${i + 1}`, name, status: 'no-iniciado', evidence: '', date: '', owner: '', verifier: '' }))

const missing = (id: string, label: string, unit: TeamDatum['unit'] = 'num', note = ''): TeamDatum => ({
  id, label, value: null, unit, level: 'pendiente', note,
})

const team: TeamDatum[] = [
  { id: 'activos', label: 'Usuarios activos de Pay Mex', value: 52, unit: 'num', level: 'reportado', note: 'El equipo los describe como validados manualmente. Falta la definición de usuario activo.' },
  { id: 'proyecto', label: 'Contrato de software a la medida', value: 200000, unit: 'usd', level: 'reportado', note: 'Pago durante cinco meses. Ingreso de proyecto: no es MRR ni ARR. Nombre del cliente reservado hasta contar con autorización.' },
  missing('registrados', 'Usuarios registrados'),
  missing('mau', 'Usuarios activos mensuales'),
  missing('wau', 'Usuarios activos semanales'),
  missing('pagados', 'Usuarios pagados', 'num', 'El equipo describe la suscripción como activa y pagada. Faltan precio, fechas de cobro y número de suscriptores.'),
  missing('mrr', 'MRR real', 'usd', 'Sin conciliación no hay ARR validado.'),
  missing('servicios', 'Ingreso de implementación y servicios', 'usd'),
  missing('gmv', 'GMV', 'usd', 'Valor bruto transaccionado: no es ingreso de Pay Mex.'),
  missing('transacciones', 'Número de transacciones'),
  missing('ticket', 'Ticket promedio', 'usd'),
  missing('margen', 'Margen bruto', 'pct', 'Separar por línea de negocio.'),
  missing('retencion', 'Retención por cohorte a 6 meses', 'pct'),
  missing('cancelaciones', 'Cancelaciones del último mes'),
  missing('repeticion', 'Clientes que repiten compra', 'pct'),
  missing('empresas', 'Clientes empresariales activos'),
  missing('pipeline', 'Pipeline ponderado', 'usd'),
  missing('firmados', 'Contratos firmados'),
  missing('negociacion', 'Contratos en negociación'),
]

const MODEL = 'Modelo de esta presentación'
const TEAM = 'Reporte del equipo, sin documento'
const log = (source: string, date = MODEL_DATE): KpiRecord => ({ source, date, owner: UNASSIGNED })
const kpiLog: Record<KpiId, KpiRecord> = {
  inversion: log('Oferta propuesta'), arr: log(MODEL), arrReal: log('Falta conciliación bancaria', ''), usuarios: log(TEAM), proyecto: log(TEAM),
  cac: log(MODEL), payback: log(MODEL), ltvCac: log(MODEL), pmf: log('Metas internas'), volumen: log('Banxico, citado por El CEO y Expansión', '2026-02-10'),
  ingreso: log(MODEL), serieA: log(MODEL), tramo: log('Lista de condiciones'),
}

const status = (hoy: ModuleStatus, doce: ModuleStatus, vision: ModuleStatus): Record<Horizon, ModuleStatus> => ({
  hoy, doce, vision,
})

export function createDefaultState(): AppState {
  return structuredClone({
    scenarioId: 'base',
    scenarios: {
      conservador: { ...BASE, newPerMonthY1: 5, newPerMonthY2: 11, newPerMonthY3: 24, arpa: 150, arpaStepY2: 20, arpaStepY3: 20, churnPct: 5, marginPct: 55, cac: 800, cacGrowthPct: 15, contractsM36: 4 },
      base: BASE,
      acelerado: { ...BASE, newPerMonthY1: 16, newPerMonthY2: 42, newPerMonthY3: 95, arpa: 200, arpaStepY2: 45, arpaStepY3: 40, churnPct: 2, marginPct: 70, cac: 380, contractsM36: 20 },
    },
    capital: {
      investment: 5_000_000, stakePct: 5, instrument: 'equity', includePool: true, poolPct: 10, othersPct: 0,
      transactionCosts: 100_000, monthlyBurn: 210_000, kiilonovaSharePct: 60, limitByBudget: true, allocation,
    },
    channels,
    thresholds: { minLtvCac: 3, maxPayback: 12, maxCycleDays: 90, minRetentionPct: 70 },
    pmf: {
      stage: 'evaluacion', firstMonthRetentionPct: 90, cohortGainPp: 0.5, repeatPct: 46, pilotPct: 22,
      recommendPct: 35, multiModulePct: 18, willingToPayPct: 30, opsPerMonth: 1.5,
      goals: {
        retention: { target: 70, evidence: 'simulacion' },
        repeat: { target: 50, evidence: 'simulacion' },
        pilot: { target: 20, evidence: 'simulacion' },
        churn: { target: 3, evidence: 'simulacion' },
        recommend: { target: 40, evidence: 'simulacion' },
      },
      answers: { vuelve: 'sin-dato', paga: 'sin-dato', recomienda: 'sin-dato', integra: 'sin-dato', aumenta: 'sin-dato', recurrente: 'sin-dato' },
    },
    runway,
    tranche: { simulate: true, amount: 5_000_000, preMoney: 100_000_000, buyer: 'inicial', targetMonth: 18, conditions },
    seriesA: {
      method: 'multiplo', arrSource: 'modelo', exitMonth: 36, manualArr: 2_490_000, multiple: 8, raise: 5_000_000,
      stakePct: 20, poolIncreasePct: 0, participation: 'diluye', secondaryPct: 20,
    },
    // Importaciones y exportaciones de mercancías 2025, con datos de Banxico citados en prensa.
    market: { volume: 143_500_000_000, capturePct: 0.1, takeRatePct: 1 },
    quality: { nrrPct: null, concentrationPct: null },
    kpiLog,
    team,
    otherLines: { pagos: null, importacion: null, creditos: null, empenos: null },
    moduleStatus: {
      trade: status('desarrollo', 'piloto', 'disponible'),
      financial: status('licencia', 'licencia', 'disponible'),
      creditos: status('licencia', 'licencia', 'disponible'),
      metales: status('licencia', 'licencia', 'disponible'),
      safe: status('roadmap', 'desarrollo', 'disponible'),
      solution: status('desarrollo', 'piloto', 'disponible'),
    },
    techStatus: { rust: 'reportado', root: 'reportado', recursiva: 'reportado', python: 'prototipo', migracion: 'hipotesis', pomdp: 'hipotesis', ag33: 'hipotesis' },
    updatedAt: MODEL_DATE,
  } satisfies AppState)
}
