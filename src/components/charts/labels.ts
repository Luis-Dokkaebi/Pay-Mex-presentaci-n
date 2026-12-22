export interface Point { text: string; x: number; y: number; r: number }
export interface Spot { x: number; y: number; anchor: 'start' | 'middle' | 'end' }
interface Box { x1: number; y1: number; x2: number; y2: number }

const CHAR = 7
const HEIGHT = 14
const GAP = 5

const hits = (a: Box, b: Box) => a.x1 < b.x2 && a.x2 > b.x1 && a.y1 < b.y2 && a.y2 > b.y1

/**
 * Coloca cada etiqueta a la derecha, izquierda, arriba o abajo de su punto sin tapar otros puntos ni etiquetas.
 * Devuelve null si no hay lugar: ese dato sigue disponible en el detalle y en la tabla.
 */
export function placeLabels(points: Point[], width: number): (Spot | null)[] {
  const dots = points.map((p): Box => ({ x1: p.x - p.r, y1: p.y - p.r, x2: p.x + p.r, y2: p.y + p.r }))
  return points.reduce<{ spots: (Spot | null)[]; taken: Box[] }>((acc, p, i) => {
    const w = p.text.length * CHAR
    const options: { spot: Spot; x1: number }[] = [
      { spot: { x: p.x + p.r + GAP, y: p.y + 4, anchor: 'start' }, x1: p.x + p.r + GAP },
      { spot: { x: p.x - p.r - GAP, y: p.y + 4, anchor: 'end' }, x1: p.x - p.r - GAP - w },
      { spot: { x: p.x, y: p.y - p.r - GAP, anchor: 'middle' }, x1: p.x - w / 2 },
      { spot: { x: p.x, y: p.y + p.r + HEIGHT, anchor: 'middle' }, x1: p.x - w / 2 },
    ]
    const boxOf = (o: { spot: Spot; x1: number }): Box => ({ x1: o.x1, x2: o.x1 + w, y1: o.spot.y - 11, y2: o.spot.y + 3 })
    const others = [...dots.filter((_, k) => k !== i), ...acc.taken]
    const free = options.find((o) => {
      const box = boxOf(o)
      return box.x1 >= 0 && box.x2 <= width && !others.some((other) => hits(box, other))
    })
    return { spots: [...acc.spots, free?.spot ?? null], taken: free ? [...acc.taken, boxOf(free)] : acc.taken }
  }, { spots: [], taken: [] }).spots
}
