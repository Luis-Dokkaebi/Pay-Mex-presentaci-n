export const QUESTIONS: { q: string; a: string }[] = [
  { q: '¿Pay Mex es fintech, importador o SaaS?', a: 'Es una plataforma comercial y tecnológica modular. Cada actividad se separa por producto y estructura jurídica; no afirmamos que Pay Mex opere directamente todas las actividades reguladas.' },
  { q: '¿Kiilonova es un chatbot?', a: 'No. Está concebida para interpretar contexto, coordinar herramientas, ejecutar procesos y verificar resultados. Sus capacidades deben demostrarse con pruebas y despliegues.' },
  { q: '¿Qué significa autoevolutivo?', a: 'Analiza resultados y propone mejoras que pasan por evaluación, pruebas, autorización, versionado y rollback. No es modificación autónoma ilimitada.' },
  { q: '¿Cómo capturarán 30% del comercio México-China?', a: 'Es una ambición de largo plazo, no un pronóstico. Empezaremos por segmentos, categorías, importadores y canales concretos, midiendo penetración y repetición.' },
  { q: '¿Qué ocurre si un agente se equivoca?', a: 'Hay validaciones, límites, trazabilidad, rutas de error, revisión humana, permisos y rollback. Las acciones sensibles no deben ejecutarse sin autorización.' },
  { q: '¿Por qué vale USD 100M post-money si el ARR actual no está validado?', a: 'USD 100M es la valuación implícita de proponer USD 5M por 5%. No sale del ARR actual. El equipo debe justificarla con mercado, tecnología, contratos, IP, crecimiento y estructura de la transacción. Puedes ajustar inversión y porcentaje en el simulador.' },
  { q: '¿Los USD 200,000 del contrato a la medida son ARR?', a: 'No. Es un contrato de software personalizado, pagado durante cinco meses. Se muestra como ingreso de proyecto, sujeto a conciliación documental.' },
  { q: '¿Los 52 usuarios prueban PMF?', a: 'No por sí solos. Son una señal inicial reportada por el equipo. Hacen falta cohortes, pagos, retención, repetición, disposición a pagar y concentración.' },
  { q: '¿Qué impide que un ERP o un modelo de IA copie la propuesta?', a: 'La defensa potencial está en integraciones, conocimiento de procesos, datos operativos, reglas semánticas, evidencia y distribución. No hay moat definitivo hasta demostrar costos de cambio, rendimiento y adopción.' },
  { q: '¿Pay Mex ya es un banco?', a: 'No. El módulo financiero es arquitectura de producto y opera mediante entidades autorizadas, según el servicio y la estructura jurídica.' },
  { q: '¿Pay Mex puede prestar dinero?', a: 'Solo con una estructura legal apropiada, propia o aliada. Originación, fondeo, administración, cobranza y riesgo de crédito se separan.' },
  { q: '¿El oro, la plata y el platino empeñados pasan a ser de Pay Mex?', a: 'No automáticamente. Las prendas se separan del inventario propio y solo cambian de propietario mediante un procedimiento legal válido.' },
  { q: '¿Qué pasa si el CAC sube?', a: 'El mismo presupuesto compra menos clientes y el payback se alarga. Hay que mejorar conversión, retención, ticket o canales. Mueve el CAC en el simulador y verás dónde se detiene el crecimiento.' },
  { q: '¿Qué pasa si la retención no se sostiene?', a: 'No se escala marketing. Se reduce la adquisición, se estudian las cohortes y se corrigen producto, onboarding y propuesta de valor.' },
  { q: '¿Qué habilita la Serie A?', a: 'ARR conciliado, crecimiento, retención, CAC repetible, márgenes, canales, seguridad, gobierno y cumplimiento. Gastar el presupuesto inicial no basta.' },
  { q: '¿Qué protege los secretos industriales?', a: 'Titularidad, contratos, confidencialidad, control de acceso, documentación, inventario y licencias. La etiqueta “secreto industrial” no sustituye esa protección.' },
  { q: '¿Qué parte del negocio tiene mayor riesgo?', a: 'Comercio internacional, crédito, empeños, custodia, pagos y cambio tienen riesgos distintos. Se modelan por separado, sin mezclar ingresos, capital y pasivos.' },
]

type Level = 'Alta' | 'Media' | 'Baja'
export const RISKS: { name: string; probability: Level; impact: Level; mitigation: string; evidence: string }[] = [
  { name: 'Ejecución y enfoque', probability: 'Alta', impact: 'Alta', mitigation: 'Trade y Solution primero; los demás módulos esperan su hito', evidence: 'Plan aprobado por el consejo' },
  { name: 'Adopción y retención', probability: 'Media', impact: 'Alta', mitigation: 'No escalar marketing sin cohortes estables', evidence: 'Cohortes mensuales' },
  { name: 'CAC mayor al esperado', probability: 'Media', impact: 'Alta', mitigation: 'Presupuesto por canal con límite de corte', evidence: 'CAC conciliado por canal' },
  { name: 'Dependencia de clientes grandes', probability: 'Alta', impact: 'Alta', mitigation: 'Límite interno de concentración', evidence: 'Ingresos por cliente' },
  { name: 'Proveedor y calidad', probability: 'Media', impact: 'Media', mitigation: 'Muestras, inspección y pagos por etapa', evidence: 'Reportes de inspección' },
  { name: 'Logística y aduanas', probability: 'Media', impact: 'Alta', mitigation: 'Revisión documental previa y agente aduanal', evidence: 'Pedimentos sin corrección' },
  { name: 'Cambiario', probability: 'Alta', impact: 'Media', mitigation: 'Escenarios y coberturas con terceros autorizados', evidence: 'Reporte de exposición' },
  { name: 'Crédito y cobranza', probability: 'Media', impact: 'Alta', mitigation: 'Fondeo separado y límites por cliente', evidence: 'Mora 30/60/90' },
  { name: 'Custodia, fraude y valuación de metales', probability: 'Media', impact: 'Alta', mitigation: 'Doble pesaje, póliza de seguro y conciliación física', evidence: 'Inventario auditado' },
  { name: 'Regulatorio', probability: 'Alta', impact: 'Alta', mitigation: 'Dictamen por módulo antes de operar', evidence: 'Opiniones legales y licencias' },
  { name: 'Ciberseguridad', probability: 'Media', impact: 'Alta', mitigation: 'Accesos mínimos y pruebas de intrusión', evidence: 'Informe de pruebas' },
  { name: 'Datos y privacidad', probability: 'Media', impact: 'Alta', mitigation: 'Minimización, permisos y avisos', evidence: 'Registro de tratamiento' },
  { name: 'Propiedad intelectual', probability: 'Media', impact: 'Alta', mitigation: 'Cesiones firmadas e inventario de IP', evidence: 'Auditoría de titularidad' },
  { name: 'Integración', probability: 'Media', impact: 'Media', mitigation: 'Conectores probados y ambiente de prueba', evidence: 'Pruebas por integración' },
  { name: 'Liquidez y runway', probability: 'Media', impact: 'Alta', mitigation: 'Gasto por hito y revisión mensual de caja', evidence: 'Conciliación bancaria' },
]

export const GOVERNANCE = [
  'Presupuesto aprobado', 'Reporte mensual al inversionista', 'KPI con definiciones estables', 'Conciliación bancaria y contable',
  'Control de gastos', 'Comité de riesgos', 'Auditoría técnica', 'Auditoría legal y de IP', 'Registro de incidentes',
  'Plan de continuidad', 'Políticas de acceso a secretos industriales',
]

export const FORMULAS: { group: string; items: { name: string; formula: string; note?: string }[] }[] = [
  { group: 'Inversión', items: [
    { name: 'Post-money', formula: 'inversión / porcentaje adquirido' },
    { name: 'Pre-money', formula: 'post-money − inversión' },
    { name: 'Runway', formula: '(inversión − costos de transacción) / consumo mensual neto' },
  ] },
  { group: 'Clientes', items: [
    { name: 'CAC', formula: 'gasto de ventas y marketing / nuevos clientes pagadores' },
    { name: 'CAC por canal', formula: '(presupuesto + clientes × (onboarding + comisión × ARPA × 12)) / clientes' },
    { name: 'Payback', formula: 'CAC / (ARPA × margen bruto)' },
    { name: 'LTV simplificado', formula: 'ARPA × margen bruto / churn mensual', note: 'Puede sobreestimar si cambian churn, margen, expansión o costos. No sustituye el análisis de cohortes. Con ingresos por transacción conviene calcularlo por cohorte y margen de contribución.' },
    { name: 'Retención en el mes m', formula: 'retención del mes 1 × (1 − churn)^(m − 1)' },
  ] },
  { group: 'Ingresos', items: [
    { name: 'Clientes finales', formula: 'iniciales + nuevos − perdidos' },
    { name: 'MRR', formula: 'clientes pagadores × ARPA + contratos × precio mensual' },
    { name: 'ARR', formula: 'MRR × 12', note: 'Solo con ingresos recurrentes. Los contratos únicos no cuentan.' },
    { name: 'Take rate', formula: 'ingreso comercial / GMV', note: 'El GMV es valor transaccionado, no ingreso.' },
    { name: 'Margen bruto', formula: 'ingresos − costos directos', note: 'EBITDA no es caja libre ni utilidad neta.' },
  ] },
  { group: 'Escala México-China', items: [
    { name: 'Volumen facilitado', formula: 'volumen bilateral × porcentaje facilitado', note: 'No es ingreso de Pay Mex.' },
    { name: 'Ingreso bruto transaccional', formula: 'volumen facilitado × take rate', note: 'No es utilidad, EBITDA ni valuación.' },
  ] },
  { group: 'Rondas', items: [
    { name: 'Valuación ilustrativa', formula: 'ARR × múltiplo elegido (se usa como pre-money)' },
    { name: 'Porcentaje vendido', formula: 'capital nuevo / post-money' },
    { name: 'Participación posterior', formula: 'participación previa × (1 − dilución de la ronda)', note: 'SAFE, notas, preferencias, pool, warrants y derechos especiales pueden cambiar el resultado.' },
    { name: 'Costo del pro rata', formula: 'participación previa × dilución × post-money' },
    { name: 'MOIC teórico', formula: '(valor en papel + efectivo hipotético) / capital invertido' },
  ] },
]

export const KNOWN_LIMITS = [
  'Churn constante: la realidad suele concentrar bajas en los primeros meses.',
  'Kiilonova enterprise usa el mismo margen bruto que las suscripciones.',
  'La Serie A supone una sola clase de acciones, sin preferencias de liquidación.',
  'Un SAFE o una nota se convierten a futuro; aquí se aproximan como equity.',
  'Los cambios se guardan solo en este navegador.',
]

export const DATA_REQUESTS = [
  'Facturas, comprobantes, contratos y órdenes de compra',
  'Extractos de cobro y conciliación con bancos',
  'Definición de usuario activo',
  'Precio, fechas de cobro y número de suscriptores pagados',
  'Historial de cohortes y registro de cancelaciones',
  'Costos directos por producto y servicio',
  'Evidencia de uso recurrente',
  'Gasto y clientes por canal',
  'Autorizaciones para citar clientes o casos',
  'Pruebas técnicas, repositorios, auditorías y titularidad de IP',
  'Perfiles, dedicación y experiencia del equipo',
  'Dictamen regulatorio de Payments, Créditos, Empeños, Metals y Safe',
]
