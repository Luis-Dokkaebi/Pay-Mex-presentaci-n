import { describe, expect, test } from 'vitest'
import * as c from '../src/model/capTable'

const start = c.initialCap(0.05, 0.1, 0)!

describe('cap table', () => {
  test('las partes suman 100% y se rechaza un reparto imposible', () => {
    expect(c.capTotal(start)).toBeCloseTo(1)
    expect(start.founders).toBeCloseTo(0.85)
    expect(c.initialCap(0.6, 0.3, 0.2)).toBeNull()
  })
  test('sin pro rata, 5% se diluye por (1 − dilución)', () => {
    const after = c.applyRound(start, { sold: 0.2, poolIncrease: 0, initialShare: 0, restTo: 'seriesA' })
    expect(after.initial).toBeCloseTo(0.04)
    expect(after.seriesA).toBeCloseTo(0.2)
    expect(c.capTotal(after)).toBeCloseTo(1)
  })
  test('con pro rata conserva su porcentaje, incluso si crece el pool', () => {
    const share = c.proRataShare(0.05, 0.2, 0.05)
    const after = c.applyRound(start, { sold: 0.2, poolIncrease: 0.05, initialShare: share, restTo: 'seriesA' })
    expect(after.initial).toBeCloseTo(0.05)
    expect(c.capTotal(after)).toBeCloseTo(1)
    expect(c.proRataShare(0.05, 0, 0)).toBe(0)
  })
  test('el segundo tramo al inversionista inicial suma participación', () => {
    const t = c.termsByPreMoney(1e8, 5e6)!
    const after = c.applyRound(start, { sold: t.sold, poolIncrease: 0, initialShare: 1, restTo: 'others' })
    expect(after.initial).toBeCloseTo(0.05 * (1 - 5 / 105) + 5 / 105)
    expect(c.termsByPreMoney(0, 5e6)).toBeNull()
  })
  test('la secundaria transfiere participación sin crear nueva', () => {
    const { cap, transferred } = c.applySecondary(start, 0.2)
    expect(transferred).toBeCloseTo(0.01)
    expect(c.capTotal(cap)).toBeCloseTo(1)
  })
})

describe('términos de la ronda', () => {
  test('por múltiplo: pre = ARR × múltiplo y vendido = capital / post', () => {
    const t = c.termsByMultiple(2.49e6, 8, 5e6)!
    expect(t.pre).toBeCloseTo(19.92e6)
    expect(t.sold).toBeCloseTo(5 / 24.92)
    expect(c.termsByMultiple(0, 8, 5e6)).toBeNull()
  })
  test('por porcentaje: post = capital / porcentaje e informa el múltiplo implícito', () => {
    const t = c.termsByStake(2.5e6, 5e6, 0.2)!
    expect(t.post).toBeCloseTo(25e6)
    expect(t.impliedMultiple).toBeCloseTo(8)
    expect(c.termsByStake(2.5e6, 5e6, 0)).toBeNull()
  })
  test('MOIC incluye efectivo de secundaria y es null sin inversión', () => {
    expect(c.moic(4e6, 5e6, 1e6)).toBeCloseTo(1)
    expect(c.moic(4e6, 0)).toBeNull()
  })
})
