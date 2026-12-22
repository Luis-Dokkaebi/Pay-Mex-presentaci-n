export type EvidenceKind =
  | 'verificado'
  | 'reportado'
  | 'estimado'
  | 'hipotesis'
  | 'objetivo'
  | 'simulacion'
  | 'pendiente'
  | 'riesgo'

/** Niveles de la barra de confianza de datos. */
export type TrustLevel = 'verificado' | 'reportado' | 'estimado' | 'simulacion' | 'pendiente'

export type ScenarioId = 'conservador' | 'base' | 'acelerado'

/** Supuestos por escenario. Los porcentajes se guardan en puntos (65 = 65%). */
export interface ScenarioAssumptions {
  initialCustomers: number
  newPerMonthY1: number
  newPerMonthY2: number
  newPerMonthY3: number
  arpa: number
  arpaStepY2: number
  arpaStepY3: number
  churnPct: number
  marginPct: number
  cac: number
  cacGrowthPct: number
  contractsM36: number
  contractStartMonth: number
  contractPrice: number
  servicesMonthly: number
  servicesMarginPct: number
  gmvMonthly: number
  takeRatePct: number
}

export type Instrument = 'equity' | 'safe' | 'nota' | 'definir'

export interface AllocationItem {
  id: string
  name: string
  pct: number
  milestone: string
  result: string
  owner: string
  dueMonth: number
  risk: string
}

export interface CapitalState {
  investment: number
  stakePct: number
  instrument: Instrument
  includePool: boolean
  poolPct: number
  othersPct: number
  transactionCosts: number
  monthlyBurn: number
  kiilonovaSharePct: number
  limitByBudget: boolean
  allocation: AllocationItem[]
}

export type ChannelFamily = 'directo' | 'alianzas' | 'distribucion'

export interface ChannelInput {
  id: string
  name: string
  short: string
  family: ChannelFamily
  active: boolean
  budget: number
  leads: number
  qualifiedPct: number
  demoPct: number
  proposalPct: number
  closePct: number
  cycleDays: number
  commissionPct: number
  onboarding: number
  arpa: number
  marginPct: number
  churnPct: number
  capacity: number
}

export interface ChannelThresholds {
  minLtvCac: number
  maxPayback: number
  maxCycleDays: number
  minRetentionPct: number
}

export type PmfStage = 'problema' | 'solucion' | 'pago' | 'retencion' | 'evaluacion' | 'respaldado'
export type Answer = 'sin-dato' | 'si' | 'no'

export interface PmfState {
  stage: PmfStage
  firstMonthRetentionPct: number
  cohortGainPp: number
  repeatPct: number
  pilotPct: number
  recommendPct: number
  multiModulePct: number
  willingToPayPct: number
  opsPerMonth: number
  goals: Record<string, { target: number; evidence: TrustLevel }>
  answers: Record<string, Answer>
}

export type MilestoneStatus = 'no-iniciado' | 'en-ejecucion' | 'evidencia' | 'validado' | 'auditoria'

export interface EvidenceItem {
  id: string
  name: string
  status: MilestoneStatus
  evidence: string
  date: string
  owner: string
  verifier: string
}

export interface RunwayMilestone {
  id: string
  name: string
  start: number
  end: number
  status: MilestoneStatus
}

export interface TrancheState {
  simulate: boolean
  amount: number
  preMoney: number
  buyer: 'inicial' | 'otro'
  targetMonth: number
  conditions: EvidenceItem[]
}

export interface SeriesAState {
  method: 'multiplo' | 'porcentaje'
  arrSource: 'modelo' | 'manual'
  exitMonth: number
  manualArr: number
  multiple: number
  raise: number
  stakePct: number
  poolIncreasePct: number
  participation: 'diluye' | 'prorrata' | 'secundaria'
  secondaryPct: number
}

/** Volumen bilateral en USD; captura y take rate en puntos. */
export interface MarketState {
  volume: number
  capturePct: number
  takeRatePct: number
}

/** Métricas que un inversionista pedirá para la Serie A. `null` = sin dato. */
export interface RoundQuality {
  nrrPct: number | null
  concentrationPct: number | null
}

export type KpiId = 'inversion' | 'arr' | 'arrReal' | 'usuarios' | 'proyecto' | 'cac' | 'payback' | 'ltvCac' | 'pmf' | 'volumen' | 'ingreso' | 'serieA' | 'tramo'

export interface KpiRecord {
  source: string
  date: string
  owner: string
}

export interface TeamDatum {
  id: string
  label: string
  value: number | null
  unit: 'usd' | 'num' | 'pct'
  level: TrustLevel
  note: string
}

export type ModuleStatus = 'disponible' | 'piloto' | 'desarrollo' | 'roadmap' | 'licencia'
export type Horizon = 'hoy' | 'doce' | 'vision'
export type TechStatus = 'reportado' | 'hipotesis' | 'prototipo' | 'piloto' | 'produccion' | 'auditoria'

export interface AppState {
  scenarioId: ScenarioId
  scenarios: Record<ScenarioId, ScenarioAssumptions>
  capital: CapitalState
  channels: ChannelInput[]
  thresholds: ChannelThresholds
  pmf: PmfState
  runway: RunwayMilestone[]
  tranche: TrancheState
  seriesA: SeriesAState
  market: MarketState
  quality: RoundQuality
  kpiLog: Record<KpiId, KpiRecord>
  team: TeamDatum[]
  otherLines: Record<'pagos' | 'importacion' | 'creditos' | 'empenos', number | null>
  moduleStatus: Record<string, Record<Horizon, ModuleStatus>>
  techStatus: Record<string, TechStatus>
  updatedAt: string
}
