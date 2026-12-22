import { describe, expect, it } from 'vitest'
import { placeLabels } from '../src/components/charts/labels'

describe('placeLabels', () => {
  it('coloca la etiqueta a la derecha cuando hay espacio', () => {
    expect(placeLabels([{ text: 'ERP', x: 50, y: 50, r: 10 }], 300)[0]?.anchor).toBe('start')
  })
  it('cambia de lado cuando la etiqueta saldría de la gráfica', () => {
    expect(placeLabels([{ text: 'Asia', x: 285, y: 50, r: 10 }], 300)[0]?.anchor).toBe('end')
  })
  it('no encima dos etiquetas vecinas', () => {
    const [a, b] = placeLabels([{ text: 'Contadores', x: 100, y: 60, r: 12 }, { text: 'Aduanales', x: 126, y: 56, r: 12 }], 400)
    expect(a?.anchor).toBe('end')
    expect(b?.anchor).toBe('start')
  })
  it('omite la etiqueta cuando no queda lugar', () => {
    expect(placeLabels([{ text: 'Texto demasiado largo', x: 20, y: 20, r: 10 }], 40)).toEqual([null])
  })
})
