import { describe, expect, test } from 'vitest'
import * as f from '../src/model/finance'

describe('valuación implícita', () => {
  test('USD 5M por 5% implica 100M post-money y 95M pre-money', () => {
    expect(f.postMoney(5e6, 0.05)).toBeCloseTo(1e8)
    expect(f.preMoney(5e6, 0.05)).toBeCloseTo(9.5e7)
  })
  test('devuelve null con porcentaje cero, mayor a 100% o inversión negativa', () => {
    expect(f.postMoney(5e6, 0)).toBeNull()
    expect(f.postMoney(5e6, 1.2)).toBeNull()
    expect(f.preMoney(-1, 0.05)).toBeNull()
  })
})

describe('CAC, payback y LTV', () => {
  test('CAC divide gasto entre clientes nuevos y es null sin clientes', () => {
    expect(f.cac(4500, 10)).toBe(450)
    expect(f.cac(4500, 0)).toBeNull()
    expect(f.cac(-1, 3)).toBeNull()
  })
  test('ejemplo del documento: payback 3.85 meses, LTV 3,900 y LTV/CAC 8.7x', () => {
    const ltv = f.simpleLtv(180, 0.65, 0.03)
    expect(f.paybackMonths(450, 180, 0.65)).toBeCloseTo(3.846, 3)
    expect(ltv).toBeCloseTo(3900)
    expect(f.ltvToCac(ltv, 450)).toBeCloseTo(8.667, 3)
  })
  test('evita dividir entre cero con churn, margen o CAC en cero', () => {
    expect(f.simpleLtv(180, 0.65, 0)).toBeNull()
    expect(f.paybackMonths(450, 180, 0)).toBeNull()
    expect(f.paybackMonths(null, 180, 0.6)).toBeNull()
    expect(f.ltvToCac(3900, 0)).toBeNull()
    expect(f.safeDiv(1, 0)).toBeNull()
    expect(f.safeDiv(Number.NaN, 2)).toBeNull()
  })
  test('advierte cuando el churn se acerca a cero', () => {
    expect(f.isLtvUnreliable(0.001)).toBe(true)
    expect(f.isLtvUnreliable(0.03)).toBe(false)
  })
  test('subir el CAC reduce los clientes financiables', () => {
    expect(f.affordableCustomers(1e6, 450)).toBe(2222)
    expect(f.affordableCustomers(1e6, 2500)).toBe(400)
    expect(f.affordableCustomers(1e6, 0)).toBeNull()
  })
})

describe('ingresos, retención y caja', () => {
  test('ARR es MRR por 12', () => {
    expect(f.arr(f.mrr(100, 180))).toBe(216_000)
    expect(f.mrr(-5, 180)).toBe(0)
  })
  test('la retención parte de 100% y baja con el churn', () => {
    expect(f.retentionAt(0, 0.9, 0.03)).toBe(1)
    expect(f.retentionAt(6, 0.9, 0.03)).toBeCloseTo(0.773, 3)
  })
  test('runway y ARR requerido', () => {
    expect(f.runwayMonths(4.9e6, 210_000)).toBeCloseTo(23.33, 2)
    expect(f.runwayMonths(4.9e6, 0)).toBeNull()
    expect(f.arrNeededFor(1e8, 8)).toBe(12_500_000)
    expect(f.arrNeededFor(1e8, 0)).toBeNull()
  })
  test.each([[4, 9.96e6], [8, 19.92e6], [12, 29.88e6], [20, 49.8e6]])('ARR de 2.49M a %ix', (multiple, value) => {
    expect(f.valuationFromArr(2.49e6, multiple)).toBeCloseTo(value)
  })
})
