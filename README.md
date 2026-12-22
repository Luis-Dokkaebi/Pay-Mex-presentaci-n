# Pay-Mex-presentaci-n

Presentación interactiva de PAY MEX para inversionistas, con Kiilonova como motor integrado. Son cinco diapositivas: Problema, Solución, Tecnología, Negocio y Simulador.

Todo el modelo corre en el navegador. No hay servidor, claves ni datos de clientes. Los cambios se guardan solo en el navegador de quien los hace.

## Uso

```bash
npm install
npm run dev
```

## Pruebas

```bash
npm test          # fórmulas, cap table, persistencia, exportación
npm run coverage
npm run build && npm run preview
npm run e2e       # pruebas de aceptación; requiere Playwright y la vista previa abierta
```

`BASE_URL=https://... npm run e2e` prueba un sitio publicado.

## Dónde está cada cosa

| Carpeta | Contenido |
|---|---|
| `src/model` | Fórmulas puras: CAC, LTV, cohortes, ARR, valuación, dilución y MOIC |
| `src/state/defaults.ts` | Todos los supuestos iniciales |
| `src/content` | Textos, módulos, agentes, riesgos y preguntas difíciles |
| `src/slides` | Las cinco diapositivas |
| `src/slides/pitch` | Diapositiva 5, parte superior: propuesta, segundo tramo, escala, operaciones, motor y evidencia |
| `src/slides/investor` | Diapositiva 5, parte inferior: simulador detallado |

Las dos partes de la diapositiva 5 leen y escriben el mismo modelo, así que sus cifras siempre coinciden.

## Límites conocidos

- Los escenarios son simulaciones. Los 52 usuarios activos y el contrato único de USD 200,000 son datos reportados por el equipo, sin documento de respaldo.
- El ARR real no está validado y el contrato único no se suma al ARR.
- La corrida de agentes es una demostración sintética: no hay agentes conectados.
- El comercio México-China de 2025 (USD 143,500 millones) sale de datos de Banxico citados por prensa. Falta cotejarlo con la serie oficial.
- El porcentaje facilitado y el take rate son hipótesis. El 30% es una ambición, no un pronóstico.
- El cap table usa una sola clase de acciones. SAFE y nota convertible se aproximan como equity.
- El nombre del cliente del contrato se omite hasta tener su autorización.
- La página es pública para quien tenga el enlace, aunque pide a los buscadores no indexarla.
