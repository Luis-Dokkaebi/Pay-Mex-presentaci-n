/**
 * Pruebas de aceptación del documento de especificación (sección 10).
 * Uso: `npm run build && npm run preview` y, en otra terminal, `npm run e2e`.
 * Con BASE_URL se prueba un sitio publicado: `BASE_URL=https://... npm run e2e`.
 */
import { createRequire } from 'node:module'

const { chromium } = createRequire(import.meta.url)('playwright')
const BASE = process.env.BASE_URL ?? 'http://localhost:4173'
const DESKTOP = { width: 1440, height: 900 }
const WIDTHS = [320, 390, 768, 1024, 1440, 1920]
const SLIDES = [1, 2, 3, 4, 5]

const browser = await chromium.launch()
const results = []

async function open(viewport = DESKTOP) {
  const context = await browser.newContext({ viewport, reducedMotion: 'reduce', acceptDownloads: true })
  const page = await context.newPage()
  page.setDefaultTimeout(8000)
  const errors = []
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()))
  page.on('pageerror', (e) => errors.push(String(e)))
  return { page, errors, close: () => context.close() }
}

async function test(name, run) {
  const session = await open()
  try {
    await run(session.page)
    if (session.errors.length) throw new Error(`Consola: ${session.errors.join(' | ')}`)
    results.push({ name, ok: true })
  } catch (error) {
    results.push({ name, ok: false, detail: String(error.message ?? error).split('\n').slice(0, 3).join(' ') })
  } finally {
    await session.close()
  }
}

const assert = (condition, message) => { if (!condition) throw new Error(message) }
const goTo = async (page, slide) => {
  await page.goto(`${BASE}/#${slide}`)
  await page.locator(`.slide-${slide} h1`).waitFor()
}
const tab = async (page, name) => {
  if ((await page.locator('.slide-5').count()) === 0) await goTo(page, 5)
  await page.getByRole('tab', { name, exact: true }).click()
}
const set = async (page, label, value) => {
  const input = page.getByLabel(`${label}, valor`, { exact: true })
  await input.fill(String(value))
  await input.press('Tab')
}
const kpi = (page, label) => page.locator('.kpis li', { has: page.getByText(label, { exact: true }) }).locator('strong').innerText()
const text = (page, selector) => page.locator(selector).first().innerText()

/** Ejecuta un cambio y exige que cada lectura indicada sea distinta después. */
async function changes(page, readings, act) {
  const before = await Promise.all(readings.map(([, read]) => read()))
  await act()
  const after = await Promise.all(readings.map(([, read]) => read()))
  readings.forEach(([name], i) => assert(before[i] !== after[i], `${name} no cambió (${before[i].slice(0, 60)})`))
  return { before, after }
}
const charts = (page) => () => text(page, '.sim-charts')

const specs = [
  ['Cambiar ARPA actualiza MRR y ARR', async (page) => {
    await tab(page, 'ARR y MRR')
    await changes(page, [['MRR y ARR en gráficas', charts(page)], ['ARR al mes 36', () => kpi(page, 'ARR al mes 36')]], () => set(page, 'ARPA del año 1', 300))
  }],
  ['Cambiar churn actualiza retención y LTV', async (page) => {
    await tab(page, 'CAC y LTV')
    await changes(page, [['LTV/CAC', () => kpi(page, 'LTV/CAC')]], () => set(page, 'Churn mensual', 6))
    await tab(page, 'PMF')
    await changes(page, [['Retención por cohorte', charts(page)]], () => set(page, 'Churn mensual', 2))
  }],
  ['Cambiar CAC actualiza payback y clientes financiables', async (page) => {
    await tab(page, 'CAC y LTV')
    const { after } = await changes(page, [['Payback', () => kpi(page, 'Payback')], ['Clientes financiables', () => text(page, '.sim-charts .figures')]], () => set(page, 'CAC objetivo', 900))
    assert(after[0] === '7.69 meses', `Payback esperado 7.69 meses, obtenido ${after[0]}`)
    assert(after[1].includes('1,111'), 'Con USD 1M y CAC de 900 deben ser 1,111 clientes')
  }],
  ['Cambiar gasto por canal actualiza su CAC', async (page) => {
    await tab(page, 'Canales')
    await changes(page, [['Fila del canal', () => text(page, '.sim-charts tbody tr')]], () => set(page, 'Presupuesto mensual', 4000))
  }],
  ['Cambiar retención actualiza el panel de PMF', async (page) => {
    await tab(page, 'PMF')
    await changes(page, [['Panel de PMF', charts(page)]], () => set(page, 'Retención a 30 días', 60))
  }],
  ['Cambiar conversión y ciclo actualiza Product-Channel Fit', async (page) => {
    await tab(page, 'Canales')
    const row = [['Fila del canal', () => text(page, '.sim-charts tbody tr')]]
    await changes(page, row, () => set(page, 'Propuesta a cliente', 70))
    await changes(page, row, () => set(page, 'Ciclo de venta', 150))
  }],
  ['Cambiar margen bruto actualiza LTV y payback', async (page) => {
    await tab(page, 'CAC y LTV')
    await changes(page, [['LTV/CAC', () => kpi(page, 'LTV/CAC')], ['Payback', () => kpi(page, 'Payback')]], () => set(page, 'Margen bruto', 40))
  }],
  ['Cambiar ARR de salida y múltiplo actualiza la valuación', async (page) => {
    await tab(page, 'Serie A')
    const pre = [['Pre-money', () => kpi(page, 'Serie A pre-money')]]
    await changes(page, pre, () => set(page, 'Múltiplo de ARR', 12))
    await changes(page, pre, () => set(page, 'Mes de la Serie A', 24))
  }],
  ['Cambiar capital y porcentaje de la Serie A actualiza la dilución', async (page) => {
    await tab(page, 'Serie A')
    const stake = [['Inversionista al final', () => kpi(page, 'Inversionista al final')]]
    await changes(page, stake, () => set(page, 'Capital a levantar', 10))
    await page.getByRole('button', { name: 'Por % ofrecido', exact: true }).click()
    await changes(page, stake, () => set(page, 'Equity ofrecido', 35))
  }],
  ['Cambiar el segundo tramo actualiza el cap table', async (page) => {
    await tab(page, 'Dilución')
    await changes(page, [['Cap table', () => text(page, '.sim-charts table')]], () => set(page, 'Monto', 10))
  }],
  ['Pro rata muestra el capital adicional requerido', async (page) => {
    await tab(page, 'Dilución')
    await changes(page, [['Inversionista al final', () => kpi(page, 'Inversionista al final')]], () => page.getByLabel('El inversionista inicial', { exact: true }).selectOption('prorrata'))
    assert(/Capital adicional requerido: US\$\d/.test(await text(page, '.sim-controls .callout')), 'Falta el monto de pro rata')
  }],
  ['La ronda base da USD 95M pre, USD 100M post y 5%', async (page) => {
    await goTo(page, 5)
    const figures = await text(page, '.sim-charts .figures')
    for (const value of ['US$95M', 'US$100M', '5%']) assert(figures.includes(value), `Falta ${value}`)
  }],
  ['Los datos reportados siguen etiquetados como reportados', async (page) => {
    await goTo(page, 5)
    await set(page, 'Inversión inicial', 7)
    await goTo(page, 4)
    for (const name of ['Usuarios activos', 'Contrato único, no ARR']) {
      const item = await page.locator('.metric-main li', { hasText: name }).innerText()
      assert(item.includes('Reportado por el equipo'), `${name} perdió su etiqueta`)
    }
    assert((await text(page, '.metric-main')).includes('No validado'), 'El ARR real debe decir No validado')
  }],
  ['Los escenarios siguen etiquetados como simulados', async (page) => {
    await goTo(page, 5)
    for (const name of ['Conservador', 'Acelerado', 'Base']) {
      await page.getByRole('button', { name, exact: true }).click()
      assert(await page.locator('.slide-5 .badge', { hasText: 'Simulado' }).first().isVisible(), `${name} sin etiqueta`)
    }
    for (const heading of ['Inversión', 'CAC y LTV', 'PMF', 'Canales', 'ARR y MRR', 'Serie A', 'Dilución']) {
      await tab(page, heading)
      const total = await page.locator('.sim-charts .chart').count()
      const tagged = await page.locator('.sim-charts .chart-head .badge', { hasText: 'Simulación' }).count()
      assert(total > 0 && total === tagged, `${heading}: ${tagged} de ${total} gráficas etiquetadas`)
    }
  }],
  ['Los cambios persisten al recargar y se pueden restablecer', async (page) => {
    await goTo(page, 5)
    await set(page, 'Inversión inicial', 8)
    await page.reload()
    const input = page.getByLabel('Inversión inicial, valor', { exact: true })
    assert((await input.inputValue()) === '8', 'No persistió')
    await page.getByRole('button', { name: 'Restablecer supuestos', exact: true }).click()
    assert((await input.inputValue()) === '5', 'No restableció')
  }],
  ['Descargar escenario entrega un CSV', async (page) => {
    await goTo(page, 5)
    const [file] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: 'Descargar escenario', exact: true }).click()])
    assert(file.suggestedFilename().endsWith('.csv'), file.suggestedFilename())
  }],
  ['Los agentes resuelven los seis cuellos y piden autorización', async (page) => {
    await goTo(page, 2)
    assert((await page.locator('.bottleneck-status', { hasText: 'Atorado' }).count()) === 6, 'Deben iniciar atorados')
    const step = page.getByRole('button', { name: 'Paso', exact: true })
    for (let i = 0; i < 24; i += 1) await step.click()
    assert((await page.locator('.bottleneck-status', { hasText: 'Listo para autorizar' }).count()) === 6, 'No resolvieron los seis')
    assert((await text(page, '.graph-now')).includes('Ninguna se ejecuta sin autorización'), 'Falta la autorización humana')
  }],
  ['La imagen del ecosistema carga y se amplía en la diapositiva 4', async (page) => {
    await goTo(page, 4)
    const image = page.locator('.ecosystem img')
    await image.scrollIntoViewIfNeeded()
    await page.waitForFunction(() => document.querySelector('.ecosystem img')?.naturalWidth > 0)
    await page.locator('.ecosystem button').click()
    assert(await page.locator('dialog[open] img').isVisible(), 'No se amplió')
  }],
  ['El teclado cambia de diapositiva y son exactamente cinco', async (page) => {
    await goTo(page, 1)
    assert((await page.locator('.slide-nav ol li').count()) === 5, 'Deben ser cinco')
    await page.keyboard.press('ArrowRight')
    await page.locator('.slide-2 h1').waitFor()
  }],
]

const responsive = WIDTHS.map((width) => [`Sin desborde horizontal a ${width} px`, async (page) => {
  await page.setViewportSize({ width, height: 844 })
  const overflow = () => page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)
  for (const slide of SLIDES) {
    await goTo(page, slide)
    assert((await overflow()) <= 0, `Diapositiva ${slide}: ${await overflow()} px`)
  }
  for (const item of await page.getByRole('tab').all()) {
    await item.click()
    assert((await overflow()) <= 0, `${await item.innerText()}: ${await overflow()} px`)
  }
}])

/** Pulsa cada botón que no esté ya elegido y exige un efecto visible. */
const idle = 'button:not([disabled]):not([aria-pressed="true"]):not([aria-selected="true"]):not([aria-current]):not(.info-btn)'
const snapshot = (page) => page.evaluate(() => document.body.innerHTML + location.hash + [...document.querySelectorAll('input,select')].map((i) => i.value + i.checked).join())
const buttons = SLIDES.map((slide) => [`Todos los botones actúan en la diapositiva ${slide}`, async (page) => {
  await goTo(page, slide)
  const names = await page.locator(`main ${idle}:visible`).evaluateAll((list) => list.map((b) => b.getAttribute('aria-label') ?? b.innerText))
  const dead = []
  for (let i = 0; i < names.length; i += 1) {
    await page.evaluate(() => localStorage.clear())
    await page.goto('about:blank')
    await goTo(page, slide)
    if (names[i] === 'Restablecer supuestos') await set(page, 'Inversión inicial', 7)
    let downloaded = false
    page.once('download', () => { downloaded = true })
    const before = await snapshot(page)
    await page.locator(`main ${idle}:visible`).nth(i).click()
    await page.waitForTimeout(names[i].startsWith('Descargar') ? 400 : 60)
    if (!downloaded && before === (await snapshot(page))) dead.push(names[i])
  }
  assert(dead.length === 0, `Sin efecto: ${dead.join(', ')}`)
}])

const queue = [...specs, ...responsive, ...buttons]
const WORKERS = 4
await Promise.all(Array.from({ length: WORKERS }, async () => {
  for (let next = queue.shift(); next; next = queue.shift()) await test(...next)
}))
await browser.close()

const failed = results.filter((r) => !r.ok)
for (const r of results) process.stdout.write(`${r.ok ? 'ok  ' : 'FAIL'} ${r.name}${r.detail ? `: ${r.detail}` : ''}\n`)
process.stdout.write(`\n${results.length - failed.length} de ${results.length} pruebas pasan\n`)
process.exitCode = failed.length ? 1 : 0
