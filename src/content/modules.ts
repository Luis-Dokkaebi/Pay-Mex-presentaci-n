export interface ModuleInfo {
  id: string
  name: string
  short: string
  user: string
  problem: string
  flow: string[]
  agents: { id: string; name: string }[]
  result: string
  income: string
  metrics: string
  risks: string
  regulation: string
  note?: string
}

export const REGULATORY_NOTE =
  'Servicios sujetos a estructura jurídica, licencias, autorizaciones y socios regulados aplicables. No se reciben depósitos ni se realizan actividades reservadas sin autorización.'

export const MODULES: ModuleInfo[] = [
  {
    id: 'trade', name: 'Pay Mex Trade', short: 'Trade',
    user: 'Tiendas, distribuidores, mayoristas y áreas de compras.',
    problem: 'Comprar en Asia exige comparar proveedores que no hablan el mismo formato.',
    flow: ['Necesidad', 'Proveedores', 'Cotización', 'Costo puesto', 'Compra', 'Entrega'],
    agents: [{ id: 'TRD-1', name: 'Sourcing' }, { id: 'TRD-2', name: 'Cotización' }, { id: 'TRD-3', name: 'Costo puesto' }],
    result: 'Una compra trazable desde la cotización hasta la entrega.',
    income: 'Margen de distribución, comisión de sourcing o cuota de importación. Se elige una por operación para no contar dos veces.',
    metrics: 'GMV, take rate, repetición de compra, tiempo de cotización.',
    risks: 'Calidad del proveedor, logística y aduana.',
    regulation: 'Comercio exterior: padrón, agente aduanal y normas del producto.',
  },
  {
    id: 'safe', name: 'Pay Mex Safe', short: 'Safe',
    user: 'Empresas con compras o deudas en otra moneda.',
    problem: 'La exposición cambiaria se descubre el día del pago.',
    flow: ['Vencimientos', 'Exposición', 'Escenarios', 'Alerta', 'Cobertura con tercero'],
    agents: [{ id: 'SAF-1', name: 'Exposición' }, { id: 'SAF-2', name: 'Escenarios' }, { id: 'SAF-3', name: 'Alertas' }],
    result: 'Una decisión de cobertura informada, con el riesgo residual a la vista.',
    income: 'Comisión de plataforma. El costo y el resultado de la cobertura se reportan aparte.',
    metrics: 'Exposición cubierta, vencimientos, riesgo residual.',
    risks: 'Una cobertura reduce el riesgo; no lo elimina ni garantiza ganancia.',
    regulation: 'Coberturas solo con contrapartes autorizadas. No es un seguro.',
  },
  {
    id: 'financial', name: 'Pay Mex Payments / Financial', short: 'Financial',
    user: 'Tesorería y cuentas por pagar.',
    problem: 'Pagos, facturas y embarques se concilian en sistemas distintos.',
    flow: ['Factura', 'Autorización', 'Pago por entidad autorizada', 'Conciliación', 'Registro'],
    agents: [{ id: 'FIN-1', name: 'Pagos' }, { id: 'FIN-2', name: 'Conciliación' }, { id: 'FIN-3', name: 'Trazabilidad' }],
    result: 'Cada pago queda ligado a su factura y su embarque.',
    income: 'Comisión por coordinación o conciliación, cuando legalmente proceda.',
    metrics: 'Pagos conciliados, diferencias abiertas, tiempo de cierre.',
    risks: 'Regulatorio, fraude y ciberseguridad.',
    regulation: 'Requiere socio o autorización según el servicio.',
    note: '“Bank” es una denominación comercial propuesta: Pay Mex no se presenta como banco autorizado.',
  },
  {
    id: 'solution', name: 'Pay Mex Solution', short: 'Solution',
    user: 'Empresas con ERP, PIM, OMS o WMS y datos inconsistentes.',
    problem: 'Un dato mal capturado se propaga por todos los sistemas.',
    flow: ['Ingesta', 'Extracción', 'Clasificación', 'Normalización', 'Integración'],
    agents: [{ id: 'SOL-1', name: 'Ingesta' }, { id: 'SOL-2', name: 'Clasificación' }, { id: 'SOL-3', name: 'Normalización' }],
    result: 'Datos maestros consistentes, con permisos y auditoría.',
    income: 'Implementación (no recurrente) y suscripción empresarial (recurrente).',
    metrics: 'Registros corregidos, integraciones activas, MRR enterprise.',
    risks: 'Integración, privacidad y dependencia de pocos clientes.',
    regulation: 'Protección de datos personales y contratos de tratamiento.',
  },
  {
    id: 'creditos', name: 'Pay Mex Créditos', short: 'Créditos',
    user: 'Pymes importadoras y particulares.',
    problem: 'El inventario en tránsito inmoviliza el capital de trabajo.',
    flow: ['Expediente', 'Capacidad de pago', 'Decisión humana', 'Originación', 'Cobranza'],
    agents: [{ id: 'CRE-1', name: 'Expediente' }, { id: 'CRE-2', name: 'Capacidad de pago' }, { id: 'CRE-3', name: 'Riesgo' }],
    result: 'Un expediente verificable para una decisión explicable.',
    income: 'Intereses y comisiones permitidas. El principal prestado nunca es ingreso.',
    metrics: 'Cartera, mora 30/60/90, pérdida esperada, costo de fondeo. Sin cartera real, sin cifras.',
    risks: 'Crédito, cobranza, fondeo y sesgo del scoring.',
    regulation: 'Solo mediante entidad propia autorizada o aliada.',
  },
  {
    id: 'metales', name: 'Pay Mex Empeños + Metals', short: 'Empeños + Metals',
    user: 'Personas y negocios con oro, plata o platino.',
    problem: 'La prenda pierde trazabilidad entre valuación, custodia y contrato.',
    flow: ['Identidad y titularidad', 'Peso y pureza', 'Valuación', 'Contrato', 'Custodia', 'Recuperación'],
    agents: [{ id: 'MET-1', name: 'Valuación' }, { id: 'MET-2', name: 'Custodia' }, { id: 'MET-3', name: 'Contrato' }],
    result: 'Cuatro registros separados: metal de clientes, prenda, inventario propio y metal adjudicado.',
    income: 'Cargos y rendimientos permitidos por contrato. El metal en custodia no es ingreso ni patrimonio.',
    metrics: 'Exposición, deterioro, diferencias de inventario. Sin operación real, sin cifras.',
    risks: 'Fraude, valuación, custodia y precio del metal.',
    regulation: 'Casa de empeño, prevención de lavado y contrato registrado.',
  },
]

export const moduleById = (id: string) => MODULES.find((m) => m.id === id) ?? MODULES[0]
