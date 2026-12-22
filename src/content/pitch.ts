import type { EvidenceKind, KpiId } from '../state/types'
import type { PmfEvidence } from '../model/pmf'

export const PMF_EVIDENCE: Record<PmfEvidence, string> = {
  insuficiente: 'Insuficiente', validacion: 'En validación', senales: 'Señales positivas', validado: 'Validado con evidencia',
}

export const LEGEND: { kind: EvidenceKind; label: string }[] = [
  { kind: 'verificado', label: 'Documentado' }, { kind: 'reportado', label: 'Reportado' }, { kind: 'hipotesis', label: 'Hipótesis' },
  { kind: 'objetivo', label: 'Objetivo' }, { kind: 'simulacion', label: 'Simulado' }, { kind: 'pendiente', label: 'Pendiente' },
]

export const KPI_INFO: Record<KpiId, { name: string; kind: EvidenceKind; status?: string; definition: string; formula: string }> = {
  inversion: { name: 'Post-money implícita', kind: 'hipotesis', definition: 'Valor que resulta de la oferta, sin valuación independiente', formula: 'inversión / porcentaje' },
  arrReal: { name: 'ARR real', kind: 'pendiente', definition: 'Ingreso recurrente conciliado con bancos', formula: 'MRR conciliado × 12' },
  arr: { name: 'ARR al mes 36', kind: 'simulacion', definition: 'Suscripciones y contratos recurrentes', formula: 'MRR × 12' },
  usuarios: { name: 'Usuarios activos', kind: 'reportado', definition: 'Falta definir actividad, pagos y cohortes', formula: 'conteo del equipo' },
  proyecto: { name: 'Contrato a la medida', kind: 'reportado', definition: 'Ingreso por proyecto durante cinco meses; no es ARR', formula: 'monto del contrato' },
  cac: { name: 'CAC objetivo', kind: 'simulacion', definition: 'Costo de ganar un cliente pagador', formula: 'gasto atribuible / clientes nuevos' },
  payback: { name: 'Payback', kind: 'simulacion', definition: 'Meses para recuperar el CAC', formula: 'CAC / (ARPA × margen bruto)' },
  ltvCac: { name: 'LTV/CAC', kind: 'simulacion', definition: 'Valor del cliente contra su costo', formula: '(ARPA × margen / churn) / CAC' },
  pmf: { name: 'Metas de PMF con evidencia', kind: 'pendiente', definition: 'Metas cumplidas y documentadas', formula: 'metas documentadas / 5' },
  volumen: { name: 'Comercio México-China 2025', kind: 'reportado', status: 'Reportado en prensa', definition: 'Importaciones más exportaciones de mercancías', formula: '133,271 + 10,215 millones de USD' },
  ingreso: { name: 'Ingreso transaccional bruto', kind: 'simulacion', definition: 'Ilustrativo; no es utilidad', formula: 'volumen × captura × take rate' },
  tramo: { name: 'Condiciones del segundo tramo', kind: 'objetivo', definition: 'Comprobadas por un verificador externo', formula: 'validadas / 12' },
  serieA: { name: 'Valuación Serie A', kind: 'simulacion', definition: 'Ilustrativa; no es promesa', formula: 'ARR × múltiplo' },
}

export const KPI_ORDER: KpiId[] = ['inversion', 'arrReal', 'usuarios', 'proyecto', 'arr', 'cac', 'payback', 'ltvCac', 'pmf', 'tramo', 'serieA', 'volumen', 'ingreso']

export const NOTES: { title: string; text: string }[] = [
  { title: 'La propuesta', text: 'Estamos proponiendo USD 5 millones por 5%, lo que implica USD 95 millones pre-money y USD 100 millones post-money. Sabemos que esa estructura debe sostenerse con evidencia y negociación formal. El capital tiene un plan de uso y objetivos verificables. Queremos convertir la tecnología en una plataforma empresarial, demostrar clientes pagadores, medir CAC por canal, validar retención y repetición, y construir ingresos recurrentes. Un segundo tramo potencial de USD 5 millones solo tendría sentido después de superar hitos técnicos, comerciales y jurídicos. La Serie A debe financiar la expansión de una operación que ya funciona, no financiar una promesa.' },
  { title: 'Tracción y ARR', text: 'Convertimos operaciones en ingresos medibles, no en métricas de vanidad. Separamos lo recurrente de los proyectos, el volumen y la cartera. Los 52 usuarios activos y el contrato de USD 200,000 son datos reportados: falta documentarlos. Todo lo demás que ven aquí es simulación y pueden moverlo.' },
  { title: 'Escala México-China', text: 'El comercio México-China ya existe y tiene una escala enorme. El problema es la fragmentación: una empresa debe encontrar proveedores, evaluar condiciones, negociar, revisar documentos, coordinar pagos, calcular costos, gestionar tipo de cambio, transporte, aduanas, inventario y distribución. Pay Mex quiere coordinar esas etapas dentro de una infraestructura comercial y tecnológica. No afirmamos que ya capturamos 30%. Lo presentamos como una ambición de largo plazo para dimensionar la oportunidad. La estrategia debe empezar por segmentos, categorías, importadores y canales específicos, con penetración y repetición medibles.' },
  { title: 'Operaciones', text: 'Cada módulo resuelve una necesidad. Trade conecta oferta y demanda; Payments coordina conciliación; Créditos atiende necesidades de financiamiento; Empeños y Metals gestionan garantías y trazabilidad; Safe ayuda a administrar exposición; Solution digitaliza operaciones. La plataforma puede aumentar el valor por cliente, pero mediremos cross-sell, margen, retención y costos.' },
  { title: 'Kiilonova', text: 'Kiilonova no es un chatbot. Un chatbot responde; Kiilonova está concebida para interpretar contexto, descomponer problemas, coordinar agentes, ejecutar herramientas y verificar resultados. LangGraph organiza flujos con estado; LangChain integra modelos y herramientas; Rust puede proporcionar ejecución y control; Python facilita investigación; C++ y ROOT pueden cubrir componentes científicos. La autoevolución está gobernada por pruebas, permisos, versionado y rollback. El valor no está en contar agentes, sino en completar operaciones confiables.' },
]

export const PITCH_RISKS = [
  'Ejecución y dispersión de módulos', 'Adopción', 'CAC', 'Márgenes', 'Errores de agentes', 'Calidad de datos', 'Regulación',
  'Concentración de clientes y proveedores', 'Runway y dilución', 'Competencia', 'Tipo de cambio y restricciones comerciales',
]
export const REGULATORY_REVIEW = [
  'Pagos, crédito y cobranza', 'Protección de datos', 'Prevención de lavado', 'Empeños, custodia y valuación', 'Uso de “Bank” o “Banco”',
  'Seguros y coberturas', 'Importaciones, aduanas y clasificación', 'Contratos, permisos y normas',
]
export const IP_CHECKS = [
  'Inventario de software, modelos, reglas y know-how', 'Cesiones firmadas de empleados y contratistas', 'Data room bajo NDA; nada crítico en público',
  'Licencias con alcance, territorio, duración y terminación', 'Licenciar el uso no transfiere la titularidad',
]
export const ROUND_TERMS = [
  { name: 'Pro rata', text: 'Derecho a comprar en la nueva ronda para conservar el porcentaje.' },
  { name: 'Preferencias', text: 'Orden de cobro si la empresa se vende. Puede cambiar el reparto.' },
  { name: 'Opciones', text: 'Ampliar el pool diluye a los accionistas existentes.' },
  { name: 'Convertibles', text: 'SAFE o nota se vuelven acciones después, con tope o descuento.' },
]
