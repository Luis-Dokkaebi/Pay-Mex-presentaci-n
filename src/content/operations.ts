export interface Operation {
  id: string
  /** Módulo que guarda el estado compartido con la diapositiva 2. */
  statusFrom: string
  name: string
  line: string
  does: string[]
  income: string
  limit: string
  metrics?: string[]
}

export const OPERATIONS: Operation[] = [
  {
    id: 'trade', statusFrom: 'trade', name: 'Trade', line: 'Conecta oferta y demanda.',
    does: [
      'Descubre productos y proveedores', 'Solicita y compara cotizaciones', 'Evalúa y negocia con proveedores', 'Normaliza condiciones comerciales',
      'Calcula el costo puesto en destino', 'Coordina documentos, logística e importación', 'Conecta importadores, distribuidores y mayoristas', 'Lee tendencias de abastecimiento',
    ],
    income: 'Sourcing, comisión, distribución, servicios o software. Solo se cuenta el cargo que se cobra.',
    limit: 'Precios, plazos, permisos y clasificación los confirman proveedores y profesionales. La IA no los inventa.',
  },
  {
    id: 'payments', statusFrom: 'financial', name: 'Financial / Payments', line: 'Coordina pagos y conciliación.',
    does: ['Coordina pagos comerciales', 'Registra facturas, órdenes, pagos y comprobantes', 'Sigue estatus y diferencias', 'Se integra con proveedores de pago autorizados'],
    income: 'Comisión por coordinación o conciliación, mediante estructura habilitada.',
    limit: 'Pay Mex no capta depósitos ni presta servicios bancarios sin autorización.',
  },
  {
    id: 'creditos', statusFrom: 'creditos', name: 'Créditos', line: 'Atiende necesidades de financiamiento.',
    does: [
      'Pymes: capital de trabajo, inventario y órdenes de importación', 'Particulares: crédito personal según capacidad de pago', 'Reúne identidad, consentimiento y documentos',
      'Evalúa capacidad y riesgo', 'Aprueba una entidad o persona facultada', 'Da seguimiento a desembolso y cobranza',
    ],
    income: 'Intereses y comisiones válidas, menos fondeo, pérdidas, costos y gastos.',
    limit: 'El principal prestado no es ingreso. Hay revisión humana, explicación de la decisión y privacidad.',
    metrics: ['Solicitudes y aprobación', 'Mora 1-30, 31-60 y 61-90', 'Cartera vencida', 'Pérdida esperada', 'Recuperación', 'Costo de fondeo', 'Rendimiento neto', 'Concentración'],
  },
  {
    id: 'empenos', statusFrom: 'metales', name: 'Empeños', line: 'Préstamos con garantía prendaria.',
    does: ['Recibe oro, plata o platino como garantía', 'Registra peso, pureza, fotos y folio', 'Documenta identidad, contrato y vencimiento', 'Controla ubicación, custodia y liberación', 'Concilia inventario físico y digital'],
    income: 'Servicios prendarios mediante estructura autorizada.',
    limit: 'El préstamo aplica un aforo conservador: nunca el 100% del valor estimado de forma automática. La prenda no es propiedad libre de Pay Mex.',
  },
  {
    id: 'metals', statusFrom: 'metales', name: 'Metals', line: 'Cuatro registros que nunca se mezclan.',
    does: ['Metal de clientes en custodia', 'Metal recibido en garantía', 'Inventario propio, si existiera', 'Bienes adjudicados por procedimiento legal'],
    income: 'Custodia y servicios mediante estructura autorizada.',
    limit: 'El metal en custodia no es capital propio, liquidez libre ni respaldo de depósitos.',
    metrics: ['Peso y pureza', 'Lote y ubicación', 'Movimientos', 'Valuación', 'Conciliación'],
  },
  {
    id: 'safe', statusFrom: 'safe', name: 'Safe', line: 'Hace visible la exposición cambiaria.',
    does: ['Mide exposición en USD/MXN y otras monedas', 'Simula escenarios', 'Alerta variaciones de costo', 'Coordina coberturas o seguros con proveedores autorizados'],
    income: 'Comisión de plataforma. Exposición, costo de cobertura, resultado y riesgo residual van separados.',
    limit: 'No es un seguro ni elimina el riesgo. Una póliza solo la emite una aseguradora autorizada.',
  },
  {
    id: 'solution', statusFrom: 'solution', name: 'Solution', line: 'Digitaliza la operación de la pyme.',
    does: ['OCR, extracción y normalización documental', 'Calidad de datos y catálogos maestros', 'Integra ERP, CRM, PIM, OMS y SQL', 'Gobierna permisos, trazabilidad y auditoría', 'Entrega analítica'],
    income: 'Suscripción recurrente. La implementación se registra aparte, como proyecto.',
    limit: 'Un proyecto a la medida no se convierte en ARR por sí solo.',
  },
]

export const CORRIDOR = [
  'Fabricantes', 'Proveedores', 'Importadores', 'Distribuidores', 'Mayoristas', 'Pymes', 'Pagos', 'Documentos', 'Aduanas', 'Logística', 'Financiamiento', 'Inventario', 'Entrega',
]

export const MARKET_SOURCES = [
  { label: 'El CEO, con datos de Banxico', url: 'https://elceo.com/economia/deficit-comercial-de-mexico-con-china-alcanza-record-de-123053-mdd/' },
  { label: 'Expansión', url: 'https://expansion.mx/economia/2026/11/16/sheinbaum-xi-jinping-apec-comercio-mexico-china' },
]

export const NOT_THE_SAME = [
  ['ARR y MRR', 'Solo ingresos recurrentes'],
  ['Implementación', 'Ingreso por proyecto'],
  ['GMV', 'Valor de mercancía facilitada'],
  ['Cartera', 'Principal pendiente, no ingreso'],
  ['Metales en custodia', 'Activos de terceros'],
  ['EBITDA y flujo de caja', 'No son ARR'],
] as const
