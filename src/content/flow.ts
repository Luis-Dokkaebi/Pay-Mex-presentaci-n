export type Lane = 'mexico' | 'transito' | 'asia'
export type View = 'pyme' | 'corporativo'

export interface Stage {
  id: string
  name: string
  lane: Lane
  problem: string
  manual: string
  payMex: string
  example: Record<View, string>
}

export const STAGES: Stage[] = [
  { id: 'demanda', name: 'Demanda', lane: 'mexico', problem: 'La demanda se intuye; pocas veces se mide.', manual: 'Preguntar a clientes y revisar ventas pasadas.', payMex: 'Reúne señales de demanda antes de comprometer inventario.', example: { pyme: 'Una tienda decide cuánto calzado pedir para la temporada.', corporativo: 'Una cadena planea el surtido de varias regiones.' } },
  { id: 'inteligencia', name: 'Inteligencia', lane: 'mexico', problem: 'Precios, tendencias y costos viven en fuentes distintas.', manual: 'Copiar datos a una hoja de cálculo.', payMex: 'Ordena oportunidades por costo puesto en destino.', example: { pyme: 'Saber si conviene importar o comprar local.', corporativo: 'Comparar categorías con reglas comunes.' } },
  { id: 'proveedores', name: 'Proveedores', lane: 'asia', problem: 'Cada proveedor responde en un formato distinto.', manual: 'Buscar catálogos y escribir uno por uno.', payMex: 'Busca y evalúa proveedores con los mismos criterios.', example: { pyme: 'Tres fábricas, tres mínimos de compra.', corporativo: 'Decenas de proveedores sin ficha comparable.' } },
  { id: 'negociacion', name: 'Negociación', lane: 'asia', problem: 'Los acuerdos quedan en mensajes sueltos.', manual: 'Negociar por chat y correo, sin historial único.', payMex: 'Guarda condiciones, versiones y responsables.', example: { pyme: 'El precio cambió y nadie sabe en qué mensaje.', corporativo: 'Compras y legal trabajan con versiones distintas.' } },
  { id: 'compra', name: 'Compra', lane: 'asia', problem: 'La orden no siempre refleja lo negociado.', manual: 'Capturar la orden otra vez a mano.', payMex: 'Genera la orden desde la cotización aprobada.', example: { pyme: 'Una orden de 2,400 pares con talla equivocada.', corporativo: 'Órdenes que no coinciden con el ERP.' } },
  { id: 'pagos', name: 'Pagos', lane: 'mexico', problem: 'El tipo de cambio se mueve entre la orden y el pago.', manual: 'Pagar por banca y avisar por correo.', payMex: 'Coordina pagos con socios autorizados y los registra.', example: { pyme: 'El anticipo cuesta más pesos que hace una semana.', corporativo: 'Varias divisas y vencimientos sin una vista única.' } },
  { id: 'documentacion', name: 'Documentos', lane: 'asia', problem: 'Factura, empaque y pedimento no siempre coinciden.', manual: 'Revisar documentos línea por línea.', payMex: 'Contrasta documentos y señala diferencias.', example: { pyme: 'La lista de empaque dice otra cantidad.', corporativo: 'Un atributo mal capturado se repite en miles de registros.' } },
  { id: 'logistica', name: 'Logística', lane: 'transito', problem: 'Una excepción sin responsable detiene el embarque.', manual: 'Llamar al agente para saber dónde va.', payMex: 'Asigna cada excepción y le da seguimiento.', example: { pyme: 'El contenedor espera un documento.', corporativo: 'Retrasos que afectan varios centros de distribución.' } },
  { id: 'entrega', name: 'Entrega', lane: 'mexico', problem: 'Lo recibido se concilia tarde contra lo pagado.', manual: 'Contar en almacén y comparar en papel.', payMex: 'Cierra la operación con evidencia de entrega.', example: { pyme: 'Faltan cajas y el reclamo no tiene respaldo.', corporativo: 'Recepción y finanzas cierran con cifras distintas.' } },
  { id: 'financiamiento', name: 'Financiamiento', lane: 'mexico', problem: 'El capital de trabajo se niega por falta de historial verificable.', manual: 'Armar un expediente desde cero para cada solicitud.', payMex: 'Prepara el expediente para una entidad autorizada.', example: { pyme: 'El dinero está en el mar y la nómina es el viernes.', corporativo: 'Financiar inventario sin mezclarlo con otras líneas.' } },
  { id: 'recompra', name: 'Recompra', lane: 'mexico', problem: 'La siguiente operación empieza otra vez desde cero.', manual: 'Repetir búsqueda, captura y trámites.', payMex: 'Reutiliza datos, reglas y evidencia de la operación anterior.', example: { pyme: 'Volver a pedir lo que sí se vendió.', corporativo: 'Resurtir con condiciones ya aprobadas.' } },
]

export interface Bottleneck {
  id: string
  n: number
  /** Índice de la etapa donde termina el tramo roto. */
  before: number
  name: string
  effect: string
  moduleId: string
}

export const BOTTLENECKS: Bottleneck[] = [
  { id: 'c1', n: 1, before: 3, name: 'Cotizaciones que no se pueden comparar', effect: 'Se elige por precio de lista, no por costo total.', moduleId: 'trade' },
  { id: 'c2', n: 2, before: 5, name: 'Tipo de cambio sin vigilancia', effect: 'El margen cambia entre la orden y el pago.', moduleId: 'safe' },
  { id: 'c3', n: 3, before: 6, name: 'Pagos que no cuadran con la factura', effect: 'La conciliación se hace a mano y tarde.', moduleId: 'financial' },
  { id: 'c4', n: 4, before: 7, name: 'Documentos que se contradicen', effect: 'El embarque se detiene hasta corregir.', moduleId: 'solution' },
  { id: 'c5', n: 5, before: 9, name: 'Capital de trabajo sin expediente', effect: 'La siguiente compra espera al siguiente cobro.', moduleId: 'creditos' },
  { id: 'c6', n: 6, before: 10, name: 'Garantías sin trazabilidad', effect: 'Prendas de clientes e inventario propio se confunden.', moduleId: 'metales' },
]
