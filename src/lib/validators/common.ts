import {LIMITS} from '@/lib/validation'
import {AppError} from '@/lib/errors'

/**
 * Sprawdza, że string po trimie ma długość w [1, max].
 * Zwraca przyciętą wartość – serwisy nie muszą robić trim() drugi raz.
 */
export function assertName(value: string, max: number, labelKey = 'labels.name'): string {
  const trimmed = value.trim()
  if (trimmed.length === 0) throw new AppError('ERR_NAME_REQUIRED', {labelKey})
  if (trimmed.length > max) throw new AppError('ERR_NAME_TOO_LONG', {labelKey, max})
  return trimmed
}

/** Sprawdza jednostkę (szt, kg, ...) – długość + niepusta po trimie. */
export function assertUnit(value: string): string {
  const trimmed = value.trim()
  if (trimmed.length === 0) {
    throw new AppError('ERR_UNIT_REQUIRED')
  }
  if (trimmed.length > LIMITS.fridgeItemUnit) {
    throw new AppError('ERR_UNIT_TOO_LONG', {max: LIMITS.fridgeItemUnit})
  }
  return trimmed
}

/** Sprawdza ilość – skończona liczba > 0. */
export function assertQuantity(value: number): number {
  if (!Number.isFinite(value) || value <= 0) {
    throw new AppError('ERR_QTY_POSITIVE')
  }
  return value
}

/** Sprawdza opcjonalny string: null lub niepusty po trimie, długość ≤ max. */
export function assertOptionalName(
  value: string | null | undefined,
  max: number,
  labelKey = 'labels.name',
): string | null {
  if (value === null || value === undefined) return null
  const trimmed = value.trim()
  if (trimmed.length === 0) return null
  if (trimmed.length > max) {
    throw new AppError('ERR_NAME_TOO_LONG', {labelKey, max})
  }
  return trimmed
}