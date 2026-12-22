export interface AgentCategory {
  id: string
  name: string
  column: 'interpretar' | 'razonar' | 'actuar' | 'gobernar'
  input: string
  output: string
  permission: string
  evidence: string
}

export const COLUMNS: Record<AgentCategory['column'], string> = {
  interpretar: 'Interpretar',
  razonar: 'Razonar',
  actuar: 'Actuar',
  gobernar: 'Validar y gobernar',
}

export const AGENT_CATEGORIES: AgentCategory[] = [
  { id: 'ingesta', name: 'Ingesta documental', column: 'interpretar', input: 'PDF, imágenes, catálogos, correos', output: 'Texto y campos extraídos', permission: 'Lectura de fuentes autorizadas', evidence: 'Archivo de origen y página' },
  { id: 'clasificacion', name: 'Clasificación', column: 'interpretar', input: 'Campos extraídos', output: 'Categoría propuesta', permission: 'Escribe borradores', evidence: 'Regla o ejemplo usado' },
  { id: 'normalizacion', name: 'Normalización', column: 'interpretar', input: 'Unidades, monedas y nombres', output: 'Atributos con un solo formato', permission: 'Escribe borradores', evidence: 'Valor antes y después' },
  { id: 'razonamiento', name: 'Razonamiento semántico', column: 'razonar', input: 'Atributos y contexto', output: 'Inconsistencias explicadas', permission: 'Solo análisis', evidence: 'Cadena de reglas aplicadas' },
  { id: 'sourcing', name: 'Sourcing y cotización', column: 'actuar', input: 'Necesidad y condiciones', output: 'Comparativo de proveedores', permission: 'No compromete compras', evidence: 'Cotización fechada' },
  { id: 'riesgo', name: 'Riesgo y cumplimiento', column: 'actuar', input: 'Operación y políticas', output: 'Alertas y bloqueos', permission: 'Puede detener, no aprobar', evidence: 'Política y versión' },
  { id: 'conciliacion', name: 'Conciliación', column: 'actuar', input: 'Pagos, facturas y entregas', output: 'Diferencias abiertas', permission: 'No mueve dinero', evidence: 'Pares conciliados' },
  { id: 'gobernanza', name: 'Evaluación y gobernanza', column: 'gobernar', input: 'Propuestas de los demás agentes', output: 'Aprobar, corregir o escalar', permission: 'Escala a una persona', evidence: 'Registro de decisión' },
]

export const EVIDENCE_FIELDS = ['Fuente', 'Regla aplicada', 'Decisión', 'Resultado', 'Autorización', 'Registro'] as const

export interface CaseStep {
  name: string
  text: string
  agents: string[]
  record: Partial<Record<(typeof EVIDENCE_FIELDS)[number], string>>
}

export const CASE_STEPS: CaseStep[] = [
  { name: 'Ingesta', text: 'Entra la ficha de una lavadora desde el catálogo.', agents: ['ingesta', 'clasificacion'], record: { Fuente: 'Ficha de catálogo sintética, 68 kg' } },
  { name: 'Inconsistencia', text: 'El sistema la asigna a “paquetería ligera”.', agents: ['normalizacion', 'razonamiento'], record: { Resultado: 'Conflicto entre peso y transporte' } },
  { name: 'Razonamiento', text: 'Un aparato de 68 kg no cabe en una categoría pensada para bultos pequeños.', agents: ['razonamiento'], record: { 'Regla aplicada': 'El peso define la clase de transporte' } },
  { name: 'Propuesta', text: 'Sugiere cambiarla a “voluminoso, entrega con dos personas”.', agents: ['razonamiento', 'riesgo'], record: { Decisión: 'Reasignar clase de transporte' } },
  { name: 'Validación', text: 'La propuesta pasa por reglas y por una persona responsable.', agents: ['gobernanza'], record: { Autorización: 'Responsable de catálogo (demo)' } },
  { name: 'Evidencia', text: 'Queda el valor anterior, el nuevo y quién lo aprobó.', agents: ['gobernanza', 'conciliacion'], record: { Resultado: 'Atributo corregido', Registro: 'Folio demo KN-0001' } },
]

export const BEFORE_AFTER = [
  { topic: 'Datos', before: 'Se capturan varias veces en sistemas distintos', after: 'Una versión con origen identificado' },
  { topic: 'Errores', before: 'Aparecen en aduana o al entregar', after: 'Se señalan antes de avanzar' },
  { topic: 'Decisiones', before: 'Quedan en correos y llamadas', after: 'Quedan con regla, responsable y fecha' },
  { topic: 'Tiempo por operación', before: 'Por medir', after: 'Por medir' },
  { topic: 'Costo por excepción', before: 'Por medir', after: 'Por medir' },
]

export const TECH_ITEMS = [
  { id: 'rust', name: 'Rust en la base de producción' },
  { id: 'root', name: 'ROOT integrado' },
  { id: 'recursiva', name: 'Arquitectura recursiva de agentes' },
  { id: 'python', name: 'Python, LangChain y LangGraph para exploración' },
  { id: 'migracion', name: 'Consolidación en Rust, C/C++ y ROOT' },
  { id: 'pomdp', name: 'H-POMDP, Recursive Meta-RL, restricciones estocásticas y topología dinámica' },
  { id: 'ag33', name: 'AG-33: diseño de 33 agentes' },
]

export const MOAT = [
  { name: 'Integraciones y contexto operativo', proof: 'Integraciones activas y tiempo de reemplazo' },
  { name: 'Datos de flujo comercial y excepciones', proof: 'Volumen de excepciones resueltas con permiso de uso' },
  { name: 'Reglas semánticas y conocimiento de dominio', proof: 'Reglas documentadas y tasa de acierto' },
  { name: 'Trazabilidad y evidencia', proof: 'Auditoría externa de registros' },
  { name: 'Aprendizaje operacional con controles', proof: 'Mejora medida entre versiones' },
  { name: 'Costos de cambio', proof: 'Renovaciones y procesos críticos conectados' },
  { name: 'Reutilización entre módulos', proof: 'Componentes compartidos por dos o más módulos' },
]

export const IP_PROTECTION = [
  'Esta presentación no revela secretos industriales; el detalle va en data room bajo NDA.',
  'Inventario de IP y titularidad, con cesiones de empleados y contratistas.',
  'Control de acceso y registro de cada divulgación.',
  'Licencias con alcance, territorio, duración, precio, sublicencias, mejoras y terminación.',
  'Licenciar know-how no transfiere su propiedad.',
  'Auditoría técnica y jurídica antes de afirmar que existe un secreto industrial protegido.',
]
