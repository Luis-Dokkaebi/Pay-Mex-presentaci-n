export interface EngineLayer { id: string; name: string; does: string; detail: string }

export const LAYERS: EngineLayer[] = [
  { id: 'ingesta', name: 'Ingesta', does: 'PDF, imágenes, correo, APIs, ERP, CRM, PIM, OMS y SQL.', detail: 'Valida formato, origen, duplicados, fecha, versión y permisos antes de aceptar un dato.' },
  { id: 'semantica', name: 'Interpretación semántica', does: 'Extrae entidades, relaciones, contexto y reglas.', detail: 'Una lavadora industrial no viaja en motocicleta. Peso, medidas, fragilidad y destino pesan más que una coincidencia de palabras. Ante un conflicto, marca la inconsistencia y pide verificación.' },
  { id: 'grafos', name: 'LangChain y LangGraph', does: 'LangChain conecta modelos y herramientas. LangGraph ordena el flujo.', detail: 'Son frameworks, no lenguajes. LangGraph mantiene estado, condiciones, ciclos, puntos de control, reintentos, rutas de error y pausas para una persona.' },
  { id: 'rust', name: 'Rust', does: 'Capa potencial de ejecución y control.', detail: 'Accesos, ciclo de vida de agentes, permisos, validación de esquemas, colas y conectores. Bibliotecas propuestas: Tokio, Axum, Serde, SQLx y OpenTelemetry.' },
  { id: 'python', name: 'Python', does: 'Investigación, modelos y evaluación.', detail: 'Prototipos, procesamiento de datos e integración con LangChain y LangGraph.' },
  { id: 'cpp', name: 'C++ y ROOT', does: 'Cálculo numérico y análisis estadístico.', detail: 'C++ cubre piezas de rendimiento. ROOT es un framework científico asociado a C++. La conexión con Rust exige interfaces claras y pruebas.' },
  { id: 'recursiva', name: 'Evaluación recursiva', does: 'Ejecuta, mide, corrige y compara.', detail: 'Clasifica la causa, prueba la corrección y revierte si empeora. Tiene límite de iteraciones, presupuesto, umbrales y criterio de parada.' },
  { id: 'evolucion', name: 'Autoevolución gobernada', does: 'Propone mejoras; no se reescribe sola.', detail: 'Cada cambio se versiona, pasa pruebas y seguridad, se compara con la versión base, pide aprobación, se despliega por etapas y puede revertirse.' },
  { id: 'gobierno', name: 'Gobernanza y evidencia', does: 'Quién, con qué dato y con qué permiso.', detail: 'Registra identidad del agente, fuente, versión, entradas, salidas, decisiones, aprobaciones y trazas.' },
]

export interface RunStep { layer: string; text: string; onlyIfIssue?: boolean }

export const RUN_STEPS: RunStep[] = [
  { layer: 'rust', text: 'Recibe y valida la solicitud: 500 unidades desde China.' },
  { layer: 'ingesta', text: 'El OCR extrae los datos de la cotización.' },
  { layer: 'semantica', text: 'Identifica producto, proveedor, cantidad, moneda y condiciones.' },
  { layer: 'grafos', text: 'Guarda el estado y ordena el flujo.' },
  { layer: 'semantica', text: 'Los agentes comparan proveedores y verifican datos.' },
  { layer: 'python', text: 'Las herramientas calculan escenarios con datos verificables.' },
  { layer: 'rust', text: 'Los servicios ejecutan validaciones y conectores.' },
  { layer: 'recursiva', text: 'El evaluador revisa la consistencia.' },
  { layer: 'recursiva', text: 'La cantidad cotizada no coincide: activa la ruta de corrección.', onlyIfIssue: true },
  { layer: 'gobierno', text: 'Falta evidencia: pide la intervención de una persona.', onlyIfIssue: true },
  { layer: 'gobierno', text: 'Genera el expediente con fuente, regla, resultado y autorización.' },
  { layer: 'gobierno', text: 'Cierra solo si cumple los criterios de aceptación.' },
]
